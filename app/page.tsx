import Site from '@/components/Site';
import { getContent } from '@/lib/getContent';
import { getGithubStats } from '@/lib/github';

export const revalidate = 21600; // GitHub numbers refresh every 6 hours; content refreshes on save

export default async function Home() {
  const content = await getContent();
  const github = await getGithubStats(content.github.username);
  return <Site content={content} github={github} />;
}
