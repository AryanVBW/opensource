import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { fetchUserPRsAcrossRepos } from '@/lib/github-api';

export async function POST(request: NextRequest) {
    try {
        // Initialize Supabase client with service role key for admin access
        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );
        // 1. Auth Check: Ensure user is an admin
        const authHeader = request.headers.get('authorization');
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

        if (profileError || profile?.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // 2. Fetch all contributors (users with role 'contributor' or just all users?)
        // For now, let's fetch all users to be safe, or maybe just those in user_profiles
        const { data: contributors, error: contributorsError } = await supabaseAdmin
            .from('user_profiles')
            .select('github_username')
            .not('github_username', 'is', null);

        if (contributorsError) {
            throw new Error(`Failed to fetch contributors: ${contributorsError.message}`);
        }

        const results = {
            totalContributors: contributors.length,
            processed: 0,
            newPRs: 0,
            skippedPRs: 0,
            errors: [] as string[],
        };

        // 3. Iterate through contributors and sync PRs
        // We'll process in chunks to avoid timeouts, but for this MVP we'll try to do as many as possible
        // or maybe just a subset if the list is huge.

        // List of repositories to scan (could be dynamic, but hardcoded for now based on common ones)
        // Ideally this should come from a config or database
        const repositories = [
            { owner: 'AryanVBW', repo: 'opensource', name: 'opensource' },
            // Add more repos here if needed, or fetch from DB
        ];

        for (const contributor of contributors) {
            if (!contributor.github_username) continue;

            try {
                // Fetch PRs from GitHub
                const { prs } = await fetchUserPRsAcrossRepos(contributor.github_username, repositories);

                for (const pr of prs) {
                    // Check if PR exists in pr_review_assignments (or wherever we store PRs)
                    // We primarily use pr_review_assignments for the dashboard

                    const { data: existingPR } = await supabaseAdmin
                        .from('pr_review_assignments')
                        .select('id')
                        .eq('pr_url', pr.html_url)
                        .single();

                    if (existingPR) {
                        results.skippedPRs++;
                        continue;
                    }

                    // Insert new PR
                    // We need a mentor_id. For now, assign to the admin running the sync or a default
                    // Using the current admin's ID as default mentor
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
                            created_at: new Date().toISOString(),
                        });

                    if (insertError) {
                        console.error(`Failed to insert PR ${pr.html_url}:`, insertError);
                        results.errors.push(`Failed to insert ${pr.html_url}: ${insertError.message}`);
                    } else {
                        results.newPRs++;
                    }
                }
                results.processed++;
            } catch (err: any) {
                console.error(`Error processing ${contributor.github_username}:`, err);
                results.errors.push(`Error processing ${contributor.github_username}: ${err.message}`);
            }
        }

        return NextResponse.json({
            message: 'Sync completed',
            results
        });

    } catch (error: any) {
        console.error('Sync failed:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
