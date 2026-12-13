import { metadataFor } from '@/lib/site';
import { NoteFeed } from '@/components/NoteFeed';

export const revalidate = 300;
export const metadata = metadataFor('Заметки', '/notes', 'Короткие заметки из блога');

export default function Notes() {
  return <NoteFeed feed="notes" />;
}
