import type { Entry } from '@/lib/content';
import { origin } from '@/lib/site';

export function StructuredData({ entry }: { entry: Entry }) {
  const post = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: entry.title,
    description: entry.description,
    url: new URL(`/${entry.section}/${entry.slug}`, origin),
    image: new URL('/metadata/image?title=' + encodeURIComponent(entry.title), origin),
    datePublished: entry.date,
    dateModified: entry.lastEdit,
    author: { '@type': 'Person', name: 'Tatiana Leonteva' },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(post).replace(/</g, '\\u003c') }}
    />
  );
}
