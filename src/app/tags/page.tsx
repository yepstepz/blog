import { Tags } from '@/components/Tags';
import { getTags } from '@/lib/content';
import { metadataFor } from '@/lib/site';

export const metadata = metadataFor('Теги', '/tags', 'Теги постов и заметок');

export default function TagList() {
  return <Tags tags={getTags()} />;
}
