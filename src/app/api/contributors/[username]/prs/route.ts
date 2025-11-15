import { NextRequest, NextResponse } from 'next/server';
import { fetchUserPRsAcrossRepos, fetchGitHubUser } from '@/lib/github-api';
import { TRACKED_REPOSITORIES } from '@/lib/tracked-repositories';

export const dynamic = 'force-dynamic';

/**
 * GET /api/contributors/[username]/prs
 * Fetch all pull requests for a specific user across tracked repositories
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    if (!username) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    // Fetch user profile
    const userProfile = await fetchGitHubUser(username);
    
    if (!userProfile) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch PRs across all tracked repositories
    const { prs, stats } = await fetchUserPRsAcrossRepos(
      username,
      TRACKED_REPOSITORIES.map(repo => ({
        owner: repo.owner,
        repo: repo.repo,
        name: repo.name,
        category: repo.category,
      }))
    );

    // Calculate additional statistics
    const repositoryStats = prs.reduce((acc, pr) => {
      const repoFullName = pr.repository.full_name;
      if (!acc[repoFullName]) {
        acc[repoFullName] = {
          name: pr.repository.name,
          fullName: repoFullName,
          url: pr.repository.html_url,
          total: 0,
          merged: 0,
          open: 0,
          closed: 0,
        };
      }
      
      acc[repoFullName].total++;
      if (pr.merged) {
        acc[repoFullName].merged++;
      } else if (pr.state === 'open') {
        acc[repoFullName].open++;
      } else {
        acc[repoFullName].closed++;
      }
      
      return acc;
    }, {} as Record<string, any>);

    return NextResponse.json({
      user: {
        login: userProfile.login,
        name: userProfile.name,
        avatar_url: userProfile.avatar_url,
        html_url: userProfile.html_url,
        bio: userProfile.bio,
        company: userProfile.company,
        location: userProfile.location,
        twitter_username: userProfile.twitter_username,
        public_repos: userProfile.public_repos,
        followers: userProfile.followers,
        following: userProfile.following,
      },
      stats,
      repositoryStats: Object.values(repositoryStats).sort((a: any, b: any) => b.total - a.total),
      prs: prs.slice(0, 100), // Limit to 100 most recent PRs for performance
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error fetching user PRs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user PRs' },
      { status: 500 }
    );
  }
}
