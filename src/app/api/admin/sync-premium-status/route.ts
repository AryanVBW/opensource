import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';
import fs from 'fs';
import path from 'path';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function normalizeRepoSlug(raw?: string | null): string | null {
    if (!raw) return null;
    let value = raw.trim();
    if (!value) return null;

    const lower = value.toLowerCase();
    if (lower.startsWith('https://') || lower.startsWith('http://')) {
        value = value.replace(/^https?:\/\/(www\.)?/i, '');
    }

    value = value
        .replace(/^github\.com\//i, '')
        .replace(/^api\.github\.com\/repos\//i, '')
        .replace(/\.git$/i, '')
        .replace(/\/$/, '');

    if (!value.includes('/') && raw.includes('/')) {
        return value.toLowerCase();
    }

    return value.toLowerCase();
}

function getPremiumRepoSet(): Set<string> {
    try {
        const csvPath = path.join(process.cwd(), 'AP-nst.csv');
        const raw = fs.readFileSync(csvPath, 'utf8');
        const lines = raw.split(/\r?\n/).slice(1); // drop header
        const set = new Set<string>();
        for (const line of lines) {
            if (!line.trim()) continue;
            const [, url = ''] = line.split(',');
            const slug = normalizeRepoSlug(url);
            if (slug) set.add(slug);
        }
        return set;
    } catch (error) {
        console.warn('Unable to load premium repo list', error);
        return new Set();
    }
}

export async function POST(request: NextRequest) {
    try {
        if (!supabaseUrl || !supabaseServiceKey) {
            return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
        }

        const authHeader = request.headers.get('authorization');
        if (!authHeader?.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const token = authHeader.substring(7);
        const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey, {
            global: { headers: { Authorization: `Bearer ${token}` } },
        });

        const { data: { user }, error: userError } = await supabase.auth.getUser(token);
        if (userError || !user) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
        }

        // Check if user is admin or mentor
        const { data: profile } = await supabase
            .from('user_profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        if (!profile || (profile.role !== 'admin' && profile.role !== 'mentor')) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const premiumRepos = getPremiumRepoSet();
        console.log(`[Premium Sync] Loaded ${premiumRepos.size} premium repos from CSV`);

        // Get first admin user to use as default mentor for unassigned premium PRs
        const { data: adminUser } = await supabase
            .from('user_profiles')
            .select('id')
            .eq('role', 'admin')
            .limit(1)
            .single();

        if (!adminUser) {
            return NextResponse.json({ error: 'No admin user found to assign premium PRs' }, { status: 500 });
        }

        const defaultMentorId = adminUser.id;
        console.log(`[Premium Sync] Using admin ${defaultMentorId} as default mentor for unassigned PRs`);

        // Fetch all contributor_prs data
        const { data: contributorData, error: fetchError } = await supabase
            .from('contributor_prs')
            .select('username, pr_list');

        if (fetchError) throw fetchError;

        console.log(`[Premium Sync] Found ${contributorData?.length || 0} contributors in contributor_prs table`);

        let insertedCount = 0;
        let updatedCount = 0;
        let skippedCount = 0;
        let totalPRsScanned = 0;

        // Process each contributor's PRs
        for (const contributor of contributorData || []) {
            const prList = Array.isArray(contributor.pr_list) ? contributor.pr_list : [];
            totalPRsScanned += prList.length;

            for (const pr of prList) {
                const prAny = pr as any;
                const repoSlug = normalizeRepoSlug(prAny.repository?.full_name || prAny.repository?.url);

                if (!repoSlug) {
                    console.log(`[Premium Sync] Skipping PR ${prAny.number} - no repo slug found`);
                    skippedCount++;
                    continue;
                }

                if (!premiumRepos.has(repoSlug)) {
                    skippedCount++;
                    continue; // Skip non-premium repos
                }

                console.log(`[Premium Sync] Found premium PR: ${contributor.username}/${repoSlug}#${prAny.number}`);

                const prNumber = typeof prAny.number === 'number' ? prAny.number : parseInt(prAny.number, 10);
                if (isNaN(prNumber)) continue;

                // Check if this PR already exists in pr_review_assignments
                const { data: existing } = await supabase
                    .from('pr_review_assignments')
                    .select('id, is_premium')
                    .eq('contributor_username', contributor.username.toLowerCase())
                    .eq('repo_slug', repoSlug)
                    .eq('pr_number', prNumber)
                    .maybeSingle();

                if (existing) {
                    // Update to ensure it's marked as premium
                    if (!existing.is_premium) {
                        await supabase
                            .from('pr_review_assignments')
                            .update({ is_premium: true })
                            .eq('id', existing.id);
                        updatedCount++;
                    }
                } else {
                    // Insert new premium PR
                    const { error: insertError } = await supabase
                        .from('pr_review_assignments')
                        .insert({
                            contributor_username: contributor.username.toLowerCase(),
                            repo_slug: repoSlug,
                            pr_number: prNumber,
                            pr_title: prAny.title || null,
                            pr_url: prAny.url || null,
                            is_premium: true,
                            mentor_id: defaultMentorId,
                        });

                    if (!insertError) {
                        insertedCount++;
                    } else {
                        console.error(`[Premium Sync] Error inserting PR:`, insertError);
                    }
                }
            }
        }

        console.log(`[Premium Sync] Summary: Scanned ${totalPRsScanned} total PRs, ${insertedCount} new, ${updatedCount} updated, ${skippedCount} skipped`);

        return NextResponse.json({
            success: true,
            message: `Synced premium PRs: ${insertedCount} new, ${updatedCount} updated.`,
            stats: { inserted: insertedCount, updated: updatedCount },
        });

    } catch (error: any) {
        console.error('Error syncing premium status:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
