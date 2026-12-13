import { getEntries } from '@/lib/content';
import { getCommentCounts } from '@/lib/webmentions';
import { metadataFor } from '@/lib/site';
import { Article } from '@/components/Article';

export const metadata = metadataFor('Все статьи', '/posts', 'Все статьи из блога');

export const revalidate = 300;

export default async function Posts() {
  const posts = getEntries('posts');
  const counts = await getCommentCounts(posts);
  return (
    <ul className="articles-list">
      {posts.map((post) => (
        <li className="block-article" key={post.slug}>
          <Article post={post} commentCount={counts.get(post)} />
        </li>
      ))}
    </ul>
  );
}
