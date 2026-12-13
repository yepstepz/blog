import Link from 'next/link';
import { feedTitles, getFeedNotes, type Feed } from '@/lib/note-feeds';
import { getCommentCounts } from '@/lib/webmentions';
import { CommentLink } from '../Comments';
import { FeedHeading } from '../FeedHeading';
import styles from './HomeNotes.module.css';

const sentences = new Intl.Segmenter('ru', { granularity: 'sentence' });

function excerpt(text: string) {
  const limit = 96;
  if (text.length <= limit) return text;

  const end = sentences.segment(text).containing(limit)?.index;
  if (end && end >= limit / 2) return text.slice(0, end).trimEnd();

  return text.slice(0, limit).replace(/\s+\S*$/, '') + '…';
}

async function NoteColumn({ feed, title }: { feed: Feed; title: string }) {
  const notes = getFeedNotes(feed).slice(0, 2);
  if (!notes.length) return null;
  const counts = await getCommentCounts(notes);

  return (
    <section className={styles.column}>
      <FeedHeading feed={feed} title={title} />
      <ul className={styles.list}>
        {notes.map((note) => (
          <li key={note.slug} className="h-entry">
            <Link className={`u-url ${styles.preview}`} href={'/notes/' + note.slug}>
              <time className="dt-published" dateTime={note.date}>
                {note.date.slice(0, 10).split('-').reverse().join('/')}
              </time>
              <span className={`p-name ${styles.title}`}>{note.title}</span>
              {note.description && (
                <span className={`p-summary ${styles.summary}`}>{excerpt(note.description)}</span>
              )}
            </Link>
            <CommentLink path={'/notes/' + note.slug} count={counts.get(note)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomeNotes() {
  return (
    <div className={styles.columns}>
      <NoteColumn feed="devlog" title={feedTitles.devlog} />
      <NoteColumn feed="notes" title="Все заметки" />
    </div>
  );
}
