import Link from 'next/link';
import type { Feed } from '@/lib/note-feeds';
import styles from '@/styles/global.module.css';

const labels = {
  devlog: 'RSS девлога',
  notes: 'RSS заметок',
  posts: 'RSS постов',
};

export function FeedHeading({ feed, title }: { feed: Feed | 'posts'; title: string }) {
  return (
    <div className={styles.feedHeading}>
      <h2>
        <Link href={'/' + feed}>
          {title}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="2" />
          </svg>
        </Link>
      </h2>
      <a
        className={styles.rss}
        href={'/rss/' + feed}
        type="application/rss+xml"
        aria-label={labels[feed]}
        title={labels[feed]}
      >
        <img src="/rss-logo.png" alt="" width="17" height="17" />
      </a>
    </div>
  );
}
