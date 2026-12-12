import { getEntries } from '@/lib/content';
import { metadataFor } from '@/lib/site';
import { Article } from '@/components/Article';

export const metadata = metadataFor('Все статьи', '/posts', 'Все статьи из блога');

export default function Posts() {
  return (
    <ul className="articles-list">
      {getEntries('posts').map((post) => (
        <li className="block-article" key={post.slug}>
          <Article post={post} />
        </li>
      ))}
    </ul>
  );
}
