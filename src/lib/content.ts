import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import matter from 'gray-matter';

type Section = 'notes' | 'posts';
type Reference = { title: string; url: string };
export type Entry = {
  slug: string;
  section: Section;
  title: string;
  date: string;
  lastEdit?: string;
  tags: string[];
  description: string;
  showTitle: boolean;
  reply?: Reference;
  syndication?: Reference;
  content: string;
};

const root = join(process.cwd(), 'content');

export function getPage(name: 'main' | 'now') {
  return matter(readFileSync(join(root, 'pages', name + '.mdx'), 'utf8'));
}

// A few older posts use single-digit days. Keep dates consistent across time zones.
function isoDate(value: string | Date) {
  if (typeof value === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(value)) {
    return value
      .split('-')
      .map((part) => part.padStart(2, '0'))
      .join('-');
  }
  return new Date(value).toISOString();
}

function summary(content: string) {
  return content
    .split('\n\n')[0]
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>|[*`]/g, '')
    .trim()
    .slice(0, 280);
}

const readEntry = cache((section: Section, slug: string): Entry | null => {
  const path = join(root, section, slug + '.mdx');
  const { data, content } = matter(readFileSync(path, 'utf8'));
  if (data.published !== true) return null;
  return {
    section,
    slug,
    title: data.title,
    date: isoDate(data.date),
    lastEdit: data.lastEdit && isoDate(data.lastEdit),
    tags: data.tags ?? [],
    showTitle: data.showTitle !== false,
    description: data.description || summary(content),
    reply: data.reply,
    syndication: data.syndication,
    content,
  };
});

export const getEntries = cache((section: Section): Entry[] => {
  return readdirSync(join(root, section))
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => readEntry(section, file.slice(0, -4)))
    .filter((entry) => entry !== null)
    .sort(newestFirst);
});

export function newestFirst(a: Entry, b: Entry) {
  return Date.parse(b.date) - Date.parse(a.date);
}

export function getEntry(section: Section, slug: string) {
  if (!/^[a-zA-Z0-9_-]+$/.test(slug)) notFound();
  try {
    return readEntry(section, slug) ?? notFound();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') notFound();
    throw error;
  }
}

export function getTags() {
  const entries = [...getEntries('posts'), ...getEntries('notes')];
  return [...new Set(entries.flatMap((entry) => entry.tags))].sort();
}
