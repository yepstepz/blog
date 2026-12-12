import type { MetadataRoute } from 'next';
import { getEntries, getTags } from '@/lib/content';
import { origin } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    '/',
    '/posts',
    '/notes',
    '/now',
    '/tags',
    ...getTags().map((tag) => '/tags/' + tag),
  ];
  const entries = [...getEntries('posts'), ...getEntries('notes')];
  return [
    ...pages.map((path) => ({ url: new URL(path, origin).href })),
    ...entries.map((entry) => ({
      url: new URL(`/${entry.section}/${entry.slug}`, origin).href,
      lastModified: entry.lastEdit || entry.date,
    })),
  ];
}
