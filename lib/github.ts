// Live GitHub numbers. With GITHUB_TOKEN set we read the contribution calendar (GraphQL).
// Without a token we read public repos and followers from the REST API, and try the
// public contribution calendar page for the graph. If GitHub can't be reached at all,
// the site shows a small card with a link to the profile instead.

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
    const [res, cal] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-site' },
        next: { revalidate: REVALIDATE },
      }).catch(() => null),
      publicCalendar(username),
    ]);
    const u = res?.ok ? await res.json().catch(() => null) : null;
    if (!u && !cal) return empty;
    return {
      ...empty,
      repos: u?.public_repos ?? null,
      followers: u?.followers ?? null,
      ...(cal ?? {}),
      live: true,
    };
  } catch {
    return empty;
  }
}

// The public calendar page that github.com shows on every profile. It gives a
// level (0 to 4) per day, which is enough to draw the graph without a token.
async function publicCalendar(username: string): Promise<Pick<GithubStats, 'total' | 'activeDays' | 'longestStreak' | 'days'> | null> {
  try {
    const res = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions`, {
      headers: { 'User-Agent': 'portfolio-site', Accept: 'text/html' },
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const cells: { date: string; level: number }[] = [];
    for (const tag of html.match(/<td[^>]*ContributionCalendar-day[^>]*>/g) ?? []) {
      const date = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
      const level = tag.match(/data-level="([0-4])"/)?.[1];
      if (date && level) cells.push({ date, level: Number(level) });
    }
    if (cells.length < 300) return null;
    cells.sort((a, b) => a.date.localeCompare(b.date));
    const days = cells.map((c) => c.level);
    let active = 0, run = 0, best = 0;
    for (const n of days) { if (n > 0) { active++; run++; best = Math.max(best, run); } else run = 0; }
    const totalText = html.replace(/\s+/g, ' ').match(/([\d,]+) contributions? in the last year/)?.[1];
    const total = totalText ? Number(totalText.replace(/,/g, '')) : null;
    return { total, activeDays: active, longestStreak: best, days };
  } catch {
    return null;
  }
}
