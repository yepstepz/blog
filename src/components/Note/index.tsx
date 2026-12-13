import cn from 'classnames';
import Link from 'next/link';
import type { Entry } from '@/lib/content';
import { Mdx } from '../Mdx';
import { CommentLink } from '../Comments';
import { Tags } from '../Tags';
import styles from './Note.module.css';
import author from './h-card.module.css';
import dates from './dt-published.module.css';
import name from './p-name.module.css';
import replies from './in-reply-to.module.css';
import syndicated from './u-syndication.module.css';

type Props = { note: Entry; embedded?: boolean; preview?: boolean; commentCount?: number };

export function Note({ note, embedded, preview, commentCount }: Props) {
  const { title, showTitle, slug, date, content, reply, syndication, tags } = note;
  const url = '/notes/' + slug;
  const cut = preview ? content.indexOf('{/* more */}') : -1;
  return (
    <article
      className={cn(
        'h-entry',
        styles.wrapper,
        embedded ? styles.wrapperEmbedded : styles.wrapperList,
      )}
    >
      {reply && (
        <div className={replies.replyWrapper}>
          in reply to{' '}
          <a className="u-in-reply-to" href={reply.url}>
            {reply.title}
          </a>
        </div>
      )}
      {showTitle && (
        <Link className={cn('p-name', name.title)} href={url}>
          {title}
        </Link>
      )}
      <div className="e-content">
        <Mdx source={cut < 0 ? content : content.slice(0, cut)} />
        {cut >= 0 && <Link href={url}>Читать далее...</Link>}
      </div>
      <div className={styles.infoWrapper}>
        {preview && <CommentLink path={url} count={commentCount} />}
        <div className={styles.postInfo}>
          <div className={styles.postData}>
            <time className={cn('dt-published', dates.timeCaption)} dateTime={date}>
              {date.slice(0, 10).split('-').reverse().join('/')}
            </time>
            {syndication && (
              <span className={syndicated.wrapper}>
                Пост в{' '}
                <a href={syndication.url} className="u-syndication">
                  {syndication.title}
                </a>
              </span>
            )}
            <Tags tags={tags} small />
            <Link href={url} className={cn('u-url', styles.slug)}>
              {url}
            </Link>
          </div>
          <div className={cn('h-card p-author', author.author, styles.author)}>
            <a className={cn('u-url', author.imageWrapper)} href="/">
              <img
                src="/avatar.jpeg"
                alt="Tatiana Leonteva"
                width="48"
                height="48"
                className="u-photo"
              />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
