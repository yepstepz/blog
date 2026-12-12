import Link from 'next/link';
import cn from 'classnames';
import styles from './TagPage.module.css';

export function Tags({ tags, small = false }: { tags: string[]; small?: boolean }) {
  if (!tags.length) return null;
  return (
    <ul className={cn(styles.tags, small && [styles.tagsSm, styles.tagsRight])}>
      {tags.map((tag) => (
        <li key={tag} className={styles.tag} data-tag={tag}>
          <Link className="p-category" href={'/tags/' + encodeURIComponent(tag)}>
            #{tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
