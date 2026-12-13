import { cache } from 'react';
import { getEntries } from './content';

export const feeds = ['notes', 'devlog'] as const;
export type Feed = (typeof feeds)[number];
export const feedTitles = { notes: 'Заметки', devlog: 'Девлог' };

const pageSize = 5;

export const getFeedNotes = cache((feed: Feed) => {
  const notes = getEntries('notes');
  return feed === 'devlog'
    ? notes.filter(({ tags }) => tags.includes('gamedev') || tags.includes('ludum'))
    : notes;
});

export const getNotePages = cache((feed: Feed) => {
  const entries = getFeedNotes(feed);
  const count = Math.max(1, Math.ceil(entries.length / pageSize));

  return Array.from({ length: count }, (_, index) => ({
    number: index + 1,
    href: index === 0 ? '/' + feed : '/' + feed + '/page/' + (index + 1),
    notes: entries.slice(index * pageSize, (index + 1) * pageSize),
  }));
});
