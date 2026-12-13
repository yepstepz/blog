import { origin } from '@/lib/site';
import { getMentions } from '@/lib/webmentions';
import styles from './Comments.module.css';

const icons = new Map([['like-of', '♡'], ['repost-of', '↻'], ['bookmark-of', '☆']]);
const rel = 'ugc nofollow noopener noreferrer';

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
