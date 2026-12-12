import type { Metadata } from 'next';
import type { Entry } from './content';

export const origin = new URL(process.env.HOME_URL || 'https://yepstepz.io');
export const siteName = 'Блог yepstepz.io';

export function metadataFor(
  title: string,
  path: string,
  description?: string,
  article = false,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      siteName,
      url: path,
      type: article ? 'article' : 'website',
      images: ['/metadata/image?title=' + encodeURIComponent(title)],
    },
  };
}

export function entryMetadata(entry: Entry) {
  return metadataFor(entry.title, `/${entry.section}/${entry.slug}`, entry.description, true);
}
