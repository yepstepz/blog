import { notFound } from 'next/navigation';
import { getEntries, getTags, newestFirst } from '@/lib/content';
import { getCommentCounts } from '@/lib/webmentions';
import { metadataFor } from '@/lib/site';
import { Note } from '@/components/Note';
import { Article } from '@/components/Article';

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;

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
  const counts = await getCommentCounts(items);
  return (
    <ul className="articles-list">
      {items.map((item) => (
        <li className="block-article" key={item.section + '/' + item.slug}>
          {item.section === 'posts' ? (
            <Article post={item} commentCount={counts.get(item)} />
          ) : (
            <Note note={item} embedded preview commentCount={counts.get(item)} />
          )}
        </li>
      ))}
    </ul>
  );
}
