import type { MetadataRoute } from 'next';

import { isIndexable, publicEnv } from '@/lib/env.ts';
import { AI_SEARCH_CRAWLERS, AI_TRAINING_CRAWLERS, SEARCH_CRAWLERS } from '@/lib/seo/crawlers.ts';

/**
 * robots.txt. Production lets search engines and AI search crawlers in; staging
 * and previews disallow everything.
 */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable) return { rules: [{ userAgent: '*', disallow: '/' }] };
  const allow = (userAgent: string) => ({ userAgent, allow: '/' });
  return {
    rules: [
      ...SEARCH_CRAWLERS.map(allow),
      ...AI_SEARCH_CRAWLERS.map(allow),
      ...AI_TRAINING_CRAWLERS.map(allow),
      { userAgent: '*', allow: '/', disallow: '/_next/data/' },
    ],
    sitemap: new URL('/sitemap.xml', publicEnv.NEXT_PUBLIC_SITE_URL).toString(),
  };
}

// Static export (Cloudflare Pages): generated once at build time.
export const dynamic = 'force-static';
