import { Comments } from '@/components/Comments';
import { getEntries, getEntry } from '@/lib/content';
import { entryMetadata } from '@/lib/site';
import { StructuredData } from '@/components/Article/StructuredData';
import { Mdx } from '@/components/Mdx';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const revalidate = 300;

export function generateStaticParams() {
  return getEntries('posts').map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return entryMetadata(getEntry('posts', (await params).slug));
}

export default async function Post({ params }: Props) {
  const post = getEntry('posts', (await params).slug);
  return (
    <article className="page h-entry">
      <StructuredData entry={post} />
      <div className="page__headline block-headline block-headline--center">
        <h1 className="headline headline--main p-name">{post.title}</h1>
        <div className="page__caption body--secondary">
          Пост создан{' '}
          <time className="dt-published" dateTime={post.date}>
            {post.date.slice(0, 10)}
          </time>
        </div>
      </div>
      <div className="page__content block-article e-content">
        <Mdx source={post.content} />
      </div>
      <div id="comments">
        <Comments path={'/posts/' + post.slug} />
      </div>
    </article>
  );
}
