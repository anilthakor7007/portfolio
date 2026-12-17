// Live GitHub numbers. With GITHUB_TOKEN set we read the contribution calendar (GraphQL);
// without it we can only show public repos and followers.

export interface GithubStats {
  username: string;
  repos: number | null;
  followers: number | null;
  total: number | null; // contributions in the last year
  activeDays: number | null;
  longestStreak: number | null;
  days: number[]; // contribution counts, oldest first, whole weeks
  live: boolean;
}

const REVALIDATE = 60 * 60 * 6;

export async function getGithubStats(username: string): Promise<GithubStats> {
  const empty: GithubStats = { username, repos: null, followers: null, total: null, activeDays: null, longestStreak: null, days: [], live: false };
  if (!username) return empty;
  const token = process.env.GITHUB_TOKEN;
  try {
    if (token) {
      const query = `query($login:String!){user(login:$login){followers{totalCount} repositories(ownerAffiliations:OWNER, privacy:PUBLIC){totalCount} contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}}}`;
      const res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-site' },
        body: JSON.stringify({ query, variables: { login: username } }),
        next: { revalidate: REVALIDATE },
      });
      const json = await res.json();
      const u = json?.data?.user;
      if (u) {
        const cal = u.contributionsCollection.contributionCalendar;
        const days: number[] = cal.weeks.flatMap((w: { contributionDays: { contributionCount: number }[] }) => w.contributionDays.map((d) => d.contributionCount));
        let active = 0, run = 0, best = 0;
        for (const n of days) { if (n > 0) { active++; run++; best = Math.max(best, run); } else run = 0; }
        return { username, repos: u.repositories.totalCount, followers: u.followers.totalCount, total: cal.totalContributions, activeDays: active, longestStreak: best, days, live: true };
      }
    }
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-site' },
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) return empty;
    const u = await res.json();
    return { ...empty, repos: u.public_repos ?? null, followers: u.followers ?? null, live: true };
  } catch {
    return empty;
  }
}
