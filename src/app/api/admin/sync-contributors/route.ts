import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { fetchUserPRsAcrossRepos } from '@/lib/github-api';

export async function POST(request: NextRequest) {
    const startTime = Date.now();

    try {
        // Initialize Supabase client with service role key for admin access
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        const authHeader = request.headers.get('authorization');
        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            supabaseServiceKey!,
            {
                global: {
                    headers: {
                        Authorization: authHeader || '',
                    },
                },
            }
        );

        // 1. Auth Check: Ensure user is an admin
        if (!authHeader) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const token = authHeader.replace('Bearer ', '');
        const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Check if user is admin
        const { data: profile, error: profileError } = await supabaseAdmin
            .from('user_profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        console.log('[Sync Contributors] User ID:', user.id);
        console.log('[Sync Contributors] Profile data:', profile);
        console.log('[Sync Contributors] Profile error:', profileError);

        if (profileError) {
            console.error('[Sync Contributors] Profile fetch error:', profileError);
            return NextResponse.json({
                error: 'Failed to fetch user profile',
                details: profileError.message
            }, { status: 500 });
        }

        if (!profile) {
            console.error('[Sync Contributors] No profile found for user:', user.id);
            return NextResponse.json({
                error: 'User profile not found. Please ensure your profile is set up correctly.'
            }, { status: 403 });
        }

        if (profile.role !== 'admin') {
            console.error('[Sync Contributors] User role is not admin:', profile.role);
            return NextResponse.json({
                error: `Forbidden: Admin access required. Your role is: ${profile.role}`
            }, { status: 403 });
        }

        console.log('[Sync Contributors] Admin check passed for user:', user.id);

        // 2. Fetch all contributors with GitHub usernames
        const { data: contributors, error: contributorsError } = await supabaseAdmin
            .from('user_profiles')
            .select('github_username')
            .not('github_username', 'is', null);

        if (contributorsError) {
            console.error('Failed to fetch contributors:', contributorsError);
            return NextResponse.json({
                error: `Failed to fetch contributors: ${contributorsError.message}`
            }, { status: 500 });
        }

        const results = {
            totalContributors: contributors.length,
            processed: 0,
            newPRs: 0,
            updatedPRs: 0,
            skippedPRs: 0,
            errors: [] as string[],
            contributorsWithPRs: [] as string[],
        };

        // List of repositories to scan
        const repositories = [
            { owner: 'AryanVBW', repo: 'opensource', name: 'opensource' },
            // Add more repos here if needed
        ];

        console.log(`Starting sync for ${contributors.length} contributors across ${repositories.length} repositories`);

        // 3. Iterate through contributors and sync PRs
        for (const contributor of contributors) {
            if (!contributor.github_username) continue;

            try {
                console.log(`Fetching PRs for ${contributor.github_username}...`);

                // Fetch PRs from GitHub
                const { prs } = await fetchUserPRsAcrossRepos(contributor.github_username, repositories);

                if (prs.length === 0) {
                    console.log(`No PRs found for ${contributor.github_username}`);
                    results.processed++;
                    continue;
                }

                console.log(`Found ${prs.length} PRs for ${contributor.github_username}`);
                results.contributorsWithPRs.push(contributor.github_username);

                for (const pr of prs) {
                    try {
                        // Check if PR exists by URL (unique identifier)
                        const { data: existingPR, error: checkError } = await supabaseAdmin
                            .from('pr_review_assignments')
                            .select('id, pr_title, pr_number')
                            .eq('pr_url', pr.html_url)
                            .maybeSingle();

                        if (checkError) {
                            console.error(`Error checking PR ${pr.html_url}:`, checkError);
                            results.errors.push(`Error checking ${pr.html_url}: ${checkError.message}`);
                            continue;
                        }

                        if (existingPR) {
                            results.skippedPRs++;
                            continue;
                        }

                        // Insert new PR
                        const { error: insertError } = await supabaseAdmin
                            .from('pr_review_assignments')
                            .insert({
                                contributor_username: contributor.github_username,
                                pr_url: pr.html_url,
                                pr_title: pr.title,
                                pr_number: pr.number,
                                repo_slug: pr.repository.full_name,
                                mentor_id: user.id, // Assign to current admin
                                is_premium: false, // Default to false, premium sync handles this separately
                                created_at: pr.created_at || new Date().toISOString(),
                                updated_at: pr.updated_at || new Date().toISOString(),
                                closed_at: pr.closed_at || null,
                                merged_at: pr.merged_at || null,
                            });

                        if (insertError) {
                            console.error(`Failed to insert PR ${pr.html_url}:`, insertError);
                            results.errors.push(`Failed to insert ${pr.html_url}: ${insertError.message}`);
                        } else {
                            results.newPRs++;
                            console.log(`Added PR #${pr.number} for ${contributor.github_username}`);
                        }
                    } catch (prError: any) {
                        console.error(`Error processing PR ${pr.html_url}:`, prError);
                        results.errors.push(`Error processing PR ${pr.html_url}: ${prError.message}`);
                    }
                }

                results.processed++;
            } catch (err: any) {
                console.error(`Error processing ${contributor.github_username}:`, err);
                results.errors.push(`Error processing ${contributor.github_username}: ${err.message}`);
            }
        }

        const duration = Date.now() - startTime;
        console.log(`Sync completed in ${duration}ms:`, results);

        return NextResponse.json({
            message: 'Sync completed successfully',
            results,
            durationMs: duration,
        });

    } catch (error: any) {
        const duration = Date.now() - startTime;
        console.error('Sync failed:', error);
        return NextResponse.json({
            error: error.message || 'Sync failed',
            durationMs: duration,
        }, { status: 500 });
    }
}
