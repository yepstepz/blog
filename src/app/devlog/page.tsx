import { metadataFor } from '@/lib/site';
import { NoteFeed } from '@/components/NoteFeed';

export const revalidate = 300;
export const metadata = metadataFor('Девлог', '/devlog', 'Девлог');

export default function Devlog() {
  return <NoteFeed feed="devlog" />;
}
