import Link from 'next/link';
import type { Entry } from '@/lib/content';
import { CommentLink } from '../Comments';
import { Tags } from '../Tags';
import styles from './Article.module.css';

type Props = { post: Entry; commentCount?: number };

export function SmallArticle({ post, commentCount }: Props) {
  return (
    <li className={styles.shortWrapper}>
      <Link href={'/posts/' + post.slug}>{post.title}</Link>
      <div className={styles.info}>
        <CommentLink path={'/posts/' + post.slug} count={commentCount} />
        <time className={styles.date} dateTime={post.date}>
          {post.date.slice(0, 10)}
        </time>
      </div>
    </li>
  );
}

export function Article({ post, commentCount }: Props) {
  return (
    <article className="h-entry">
      <div className="block-info block-info--sm">
        <Tags tags={post.tags} />
      </div>
      <div className="block-headline">
        <h2 className="headline headline--third p-name">{post.title}</h2>
      </div>
      <p className="body body--secondary p-summary">{post.description}</p>
      <span className={`read-link ${styles.info}`}>
        <Link
          className="u-url"
          href={'/posts/' + post.slug}
          aria-label={'Читать далее — ' + post.title}
        >
          Читать далее
        </Link>
        <CommentLink path={'/posts/' + post.slug} count={commentCount} />
      </span>
    </article>
  );
}
