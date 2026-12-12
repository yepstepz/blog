import { notFound } from 'next/navigation';
import { getEntries, getTags, newestFirst } from '@/lib/content';
import { metadataFor } from '@/lib/site';
import { Note } from '@/components/Note';
import { Article } from '@/components/Article';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return getTags().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return metadataFor('Тег ' + slug, '/tags/' + slug, 'Все статьи и заметки по тегу ' + slug);
}

export default async function TagPage({ params }: Props) {
  const { slug } = await params;
  const items = [...getEntries('notes'), ...getEntries('posts')]
    .filter((entry) => entry.tags.includes(slug))
    .sort(newestFirst);
  if (!items.length) notFound();
  return (
    <ul className="articles-list">
      {items.map((item) => (
        <li className="block-article" key={item.section + '/' + item.slug}>
          {item.section === 'posts' ? (
            <Article post={item} />
          ) : (
            <Note note={item} embedded preview />
          )}
        </li>
      ))}
    </ul>
  );
}
