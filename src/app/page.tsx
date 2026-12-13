import { getEntries, getPage } from '@/lib/content';
import { getCommentCounts } from '@/lib/webmentions';
import { metadataFor } from '@/lib/site';
import { SmallArticle } from '@/components/Article';
import { FeedHeading } from '@/components/FeedHeading';
import { HomeNotes } from '@/components/HomeNotes';
import { Mdx } from '@/components/Mdx';

export const metadata = metadataFor('Главная страница', '/', 'Пишу про себя, фронтенд и книги.');

export const revalidate = 300;

export default async function Home() {
  const posts = getEntries('posts').slice(0, 5);
  const counts = await getCommentCounts(posts);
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
      <HomeNotes />
      <FeedHeading feed="posts" title="Последние посты" />
      <ul className="m0 p0">
        {posts.map((post) => (
          <SmallArticle key={post.slug} post={post} commentCount={counts.get(post)} />
        ))}
      </ul>
    </>
  );
}
