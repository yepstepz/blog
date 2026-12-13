import { Comments } from '@/components/Comments';
import { getEntries, getEntry } from '@/lib/content';
import { entryMetadata } from '@/lib/site';
import { StructuredData } from '@/components/Article/StructuredData';
import discussions from '../../../../content/discussions.json';
import { Note } from '@/components/Note';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const revalidate = 300;

export function generateStaticParams() {
  return getEntries('notes').map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return entryMetadata(getEntry('notes', (await params).slug));
}

export default async function SingleNote({ params }: Props) {
  const note = getEntry('notes', (await params).slug);
  const discussion = discussions.find((item) => item.slug === note.slug);
  return (
    <>
      <StructuredData entry={note} />
      <Note note={note} />
      <div id="comments">
        <Comments path={'/notes/' + note.slug} />
        {discussion && (
          <p>
            <a href={discussion.url} rel="noreferrer">
              Обсуждение в {discussion.service}
            </a>
          </p>
        )}
      </div>
    </>
  );
}
