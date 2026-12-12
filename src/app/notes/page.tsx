import { getEntries } from '@/lib/content';
import { metadataFor } from '@/lib/site';
import { Note } from '@/components/Note';

export const metadata = metadataFor('Заметки', '/notes', 'Короткие заметки из блога');

export default function Notes() {
  return getEntries('notes').map((note) => <Note key={note.slug} note={note} preview />);
}
