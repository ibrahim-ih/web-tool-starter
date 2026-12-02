import type { MetadataRoute } from 'next';

import { sitemapEntries, sitemapPages } from '@/lib/seo/sitemap.ts';

/** sitemap.xml with lastmod and an hreflang alternate for every language. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries(await sitemapPages());
}

// Static export (Cloudflare Pages): generated once at build time.
export const dynamic = 'force-static';
