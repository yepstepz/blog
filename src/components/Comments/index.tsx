import Link from 'next/link';
import { origin } from '@/lib/site';
import { getMentions } from '@/lib/webmentions';
import styles from './Comments.module.css';

const icons = new Map([['like-of', '♡'], ['repost-of', '↻'], ['bookmark-of', '☆']]);
const rel = 'ugc nofollow noopener noreferrer';

export function CommentLink({ path, count }: { path: string; count?: number }) {
  if (!count) return null;
  const label = 'Комментарии: ' + count;
  return (
    <Link href={path + '#comments'} className={styles.link} aria-label={label} title={label}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M8 18 3 22V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4Z"
          stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      {count}
    </Link>
  );
}

export async function Comments({ path }: { path: string }) {
  const comments = await getMentions(new URL(path, origin).href);
  if (!comments.length) return null;
  return (
    <section className={styles.comments}>
      <h3>Комментарии: {comments.length}</h3>
      <ul>
        {comments.map(({ id, url, profile, author, date, kind, text }) => (
          <li className="p-comment h-cite" key={id} id={`wm-${id}`}>
            <div className={styles.meta}>
              <a className="p-author h-card" href={profile} rel={rel}>{author}</a>
              <a className="u-url" href={url} rel={rel}>
                {icons.get(kind)} <time className="dt-published" dateTime={date}>{date.slice(0, 10)}</time>
              </a>
            </div>
            {text && <div className="e-content">{text}</div>}
          </li>
        ))}
      </ul>
    </section>
  );
}
