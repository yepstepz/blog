import { notFound } from 'next/navigation';
import { NoteFeed } from '@/components/NoteFeed';
import { feeds, feedTitles, getNotePages, type Feed } from '@/lib/note-feeds';
import { metadataFor } from '@/lib/site';

type Props = { params: Promise<{ feed: Feed; number: string }> };
export const dynamicParams = false;

export const revalidate = 300;
export function generateStaticParams() {
  return feeds.flatMap((feed) =>
    getNotePages(feed).slice(1).map(({ number }) => ({ feed, number: String(number) })),
  );
}

export async function generateMetadata({ params }: Props) {
  const { feed, number } = await params;
  const page = getNotePages(feed)[Number(number) - 1];
  if (!page) notFound();
  const title = feedTitles[feed];
  return metadataFor(title + ' · ' + number, page.href, title);
}

export default async function ArchivePage({ params }: Props) {
  const { feed, number } = await params;
  return <NoteFeed feed={feed} page={Number(number)} />;
}
