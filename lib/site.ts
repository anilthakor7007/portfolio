// The site's public address, used for SEO links, the sitemap and share images.
// Set SITE_URL once the domain is final; on Vercel it falls back to the
// production domain Vercel gives the project.
export function siteUrl(): string {
  const raw =
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`) ||
    'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}
