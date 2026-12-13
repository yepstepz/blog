import Link from 'next/link';
import { notFound } from 'next/navigation';
import { feedTitles, getNotePages, type Feed } from '@/lib/note-feeds';
import { getCommentCounts } from '@/lib/webmentions';
import { Note } from '@/components/Note';
import styles from './NoteFeed.module.css';

type Props = { feed: Feed; page?: number };

export async function NoteFeed({ feed, page = 1 }: Props) {
  const pages = getNotePages(feed);
  const current = pages[page - 1];
  if (!current) notFound();

  const counts = await getCommentCounts(current.notes);
  const previous = pages[page - 2];
  const next = pages[page];
  const start = Math.max(0, Math.min(page - 2, pages.length - 4));

  return (
    <>
      <div className={styles.heading}>
        <h1>{feedTitles[feed]}</h1>
        <a href={'/rss/' + feed} type="application/rss+xml">
          <img className="icon" src="/rss-logo.png" alt="" />
          {feed === 'devlog' ? 'RSS девлога' : 'RSS заметок'}
        </a>
      </div>
      {current.notes.map((note) => (
        <Note key={note.slug} note={note} preview commentCount={counts.get(note)} />
      ))}
      {pages.length > 1 && (
        <nav className={styles.pagination} aria-label="Страницы заметок">
          {previous && (
            <Link href={previous.href} rel="prev" aria-label="Предыдущая страница">←</Link>
          )}
          {pages.slice(start, start + 4).map(({ number, href }) =>
            number === page ? (
              <span key={href} aria-current="page">{number}</span>
            ) : (
              <Link key={href} href={href} aria-label={'Страница ' + number}>{number}</Link>
            ),
          )}
          {next && (
            <Link href={next.href} rel="next" aria-label="Следующая страница">→</Link>
          )}
        </nav>
      )}
    </>
  );
}
