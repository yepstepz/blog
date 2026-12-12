import Link from 'next/link';
import { getEntries, getPage } from '@/lib/content';
import { metadataFor } from '@/lib/site';
import { SmallArticle } from '@/components/Article';
import { Note } from '@/components/Note';
import { Mdx } from '@/components/Mdx';
import styles from '@/styles/global.module.css';

export const metadata = metadataFor('Главная страница', '/', 'Пишу про себя, фронтенд и книги.');

export default function Home() {
  const posts = getEntries('posts').slice(0, 5);
  const latest = getEntries('notes')[0];
  return (
    <>
      <div className="page__content h-entry">
        <h1 className="p-name">
          Привет! Меня зовут <span className="text--violet">Татьяна</span>.
        </h1>
        <div className="e-content body">
          <Mdx source={getPage('main').content} />
        </div>
      </div>
      <div className={styles.titleWithButton}>
        <h2>Последние посты</h2>
        <Link className="button" href="/posts">
          Все посты
        </Link>
      </div>
      <ul className="m0 p0">
        {posts.map((post) => (
          <SmallArticle key={post.slug} post={post} />
        ))}
      </ul>
      {latest && (
        <>
          <div className={styles.titleWithButton}>
            <h2>Последняя заметка</h2>
            <Link className="button" href="/notes">
              Все заметки
            </Link>
          </div>
          <Note note={latest} preview embedded />
        </>
      )}
    </>
  );
}
