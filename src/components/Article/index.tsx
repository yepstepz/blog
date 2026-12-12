import Link from 'next/link';
import type { Entry } from '@/lib/content';
import { Tags } from '../Tags';
import styles from './Article.module.css';

export function SmallArticle({ post }: { post: Entry }) {
  return (
    <li className={styles.shortWrapper}>
      <Link href={'/posts/' + post.slug}>{post.title}</Link>
      <time className={styles.date} dateTime={post.date}>
        {post.date.slice(0, 10)}
      </time>
    </li>
  );
}

export function Article({ post }: { post: Entry }) {
  return (
    <article className="h-entry">
      <div className="block-info block-info--sm">
        <Tags tags={post.tags} />
      </div>
      <div className="block-headline">
        <h2 className="headline headline--third p-name">{post.title}</h2>
      </div>
      <p className="body body--secondary p-summary">{post.description}</p>
      <span className="read-link">
        <Link
          className="u-url"
          href={'/posts/' + post.slug}
          aria-label={'Читать далее — ' + post.title}
        >
          Читать далее
        </Link>
      </span>
    </article>
  );
}
