import type { MetadataRoute } from 'next';
import { BASE_URL } from '@/app/config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Search engines, Meta-WebIndexer and link previews may crawl the site.
      { userAgent: '*', allow: '/' },
      // These are distinct from OAI-SearchBot and Claude-SearchBot.
      { userAgent: ['GPTBot', 'ClaudeBot'], disallow: '/' },
    ],
    sitemap: BASE_URL ? new URL('/sitemap.xml', BASE_URL).href : undefined,
  };
}
