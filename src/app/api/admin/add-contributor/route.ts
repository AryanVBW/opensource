import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { fetchUserPRsAcrossRepos, fetchUserGlobalPRs } from '@/lib/github-api';
import { getPremiumRepoSet, normalizeRepoSlug } from '@/lib/supabase-contributor-prs';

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

        console.log('[Add Contributor] User ID:', user.id);
        console.log('[Add Contributor] Profile data:', profile);
        console.log('[Add Contributor] Profile error:', profileError);

        if (profileError) {
            console.error('[Add Contributor] Profile fetch error:', profileError);
            return NextResponse.json({
                error: 'Failed to fetch user profile',
                details: profileError.message
            }, { status: 500 });
        }

        if (!profile) {
            console.error('[Add Contributor] No profile found for user:', user.id);
            return NextResponse.json({
                error: 'User profile not found. Please ensure your profile is set up correctly.'
            }, { status: 403 });
        }

        if (profile.role !== 'admin') {
            console.error('[Add Contributor] User role is not admin:', profile.role);
            return NextResponse.json({
                error: `Forbidden: Admin access required. Your role is: ${profile.role}`
            }, { status: 403 });
        }

        console.log('[Add Contributor] Admin check passed for user:', user.id);

        // 2. Parse request body
        const body = await request.json();
        const { githubUsername } = body;

        if (!githubUsername || typeof githubUsername !== 'string') {
            return NextResponse.json({ error: 'GitHub username is required' }, { status: 400 });
        }

        const cleanUsername = githubUsername.trim().toLowerCase();

        if (!cleanUsername) {
            return NextResponse.json({ error: 'GitHub username cannot be empty' }, { status: 400 });
        }

        console.log(`Adding contributor: ${cleanUsername}`);

        // 3. Check if user profile exists, create if not
        const { data: existingProfile } = await supabaseAdmin
            .from('user_profiles')
            .select('id, github_username')
            .eq('github_username', cleanUsername)
            .maybeSingle();

        if (!existingProfile) {
            console.log(`Creating user profile for ${cleanUsername}`);
            const { error: profileCreateError } = await supabaseAdmin
                .from('user_profiles')
                .insert({
                    github_username: cleanUsername,
                    role: 'contributor',
                    display_name: cleanUsername,
                });

            if (profileCreateError) {
                console.error('Failed to create user profile:', profileCreateError);
                // Continue anyway - we can still add PRs
            }
        }

        // 4. Fetch PRs from GitHub using global search
        console.log(`Fetching all PRs for ${cleanUsername} from GitHub...`);

        // Import dynamically to avoid circular dependencies if any, or just standard import
        // We need to import these at the top level, but for this replacement chunk I'll assume they are imported
        // I will update the imports in a separate chunk or assume I can do it here if I replace the whole file or top part

        const allPrs = await fetchUserGlobalPRs(cleanUsername);

        if (allPrs.length === 0) {
            return NextResponse.json({
                message: `No PRs found for ${cleanUsername} on GitHub`,
                results: {
                    username: cleanUsername,
                    totalPRs: 0,
                    newPRs: 0,
                    skippedPRs: 0,
                    errors: [],
                },
                durationMs: Date.now() - startTime,
            });
        }

        console.log(`Found ${allPrs.length} total PRs for ${cleanUsername}. Processing...`);

        // Get premium repos
        const premiumRepos = getPremiumRepoSet();

        // 5. Insert PRs into database
        const results = {
            username: cleanUsername,
            totalPRs: allPrs.length,
            newPRs: 0,
            skippedPRs: 0,
            errors: [] as string[],
        };

        for (const pr of allPrs) {
            try {
                // Check if PR already exists
                const { data: existingPR } = await supabaseAdmin
                    .from('pr_review_assignments')
                    .select('id')
                    .eq('pr_url', pr.html_url)
                    .maybeSingle();

                if (existingPR) {
                    results.skippedPRs++;
                    continue;
                }

                // Determine if premium
                const slug = normalizeRepoSlug(pr.repository.full_name);
                const isPremium = slug && premiumRepos.has(slug);

                // Insert new PR
                const { error: insertError } = await supabaseAdmin
                    .from('pr_review_assignments')
                    .insert({
                        contributor_username: cleanUsername,
                        pr_url: pr.html_url,
                        pr_title: pr.title,
                        pr_number: pr.number,
                        repo_slug: pr.repository.full_name,
                        mentor_id: user.id, // Assign to current admin
                        is_premium: isPremium || false,
                        created_at: pr.created_at || new Date().toISOString(),
                        updated_at: pr.updated_at || new Date().toISOString(),
                        closed_at: pr.closed_at || null,
                        merged_at: pr.merged_at || null,
                    });

                if (insertError) {
                    console.error(`Failed to insert PR ${pr.html_url}:`, insertError);
                    results.errors.push(`Failed to insert PR #${pr.number}: ${insertError.message}`);
                } else {
                    results.newPRs++;
                    console.log(`Added PR #${pr.number} for ${cleanUsername} (Premium: ${isPremium})`);
                }
            } catch (prError: any) {
                console.error(`Error processing PR ${pr.html_url}:`, prError);
                results.errors.push(`Error processing PR #${pr.number}: ${prError.message}`);
            }
        }

        // Revalidate pages to show new contributor immediately
        revalidatePath('/contributors');
        revalidatePath('/pr-contributors');

        return NextResponse.json({
            message: `Successfully processed ${cleanUsername}`,
            results,
            durationMs: Date.now() - startTime,
        });

    } catch (error: any) {
        const duration = Date.now() - startTime;
        console.error('Add contributor failed:', error);
        return NextResponse.json({
            error: error.message || 'Failed to add contributor',
            durationMs: duration,
        }, { status: 500 });
    }
}
