import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cache } from 'react';
import type { Entry } from './content';
import { origin } from './site';

type Mention = {
  id: number;
  target: string;
  url: string;
  author: string;
  profile: string;
  date: string;
  text: string;
  kind: string;
};

function object(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : {};
}

function httpUrl(value: unknown) {
  if (typeof value !== 'string' || value.length > 4096) return;
  const url = URL.parse(value);
  if (!url || url.username || url.password) return;
  if (url.protocol === 'https:' || url.protocol === 'http:') return url;
}

function parseMention(value: unknown): Mention | undefined {
  const item = object(value);
  if (item['wm-private'] !== undefined && item['wm-private'] !== false) return;
  const page = httpUrl(item['wm-target']);
  if (!page) return;
  page.hash = '';

  const id = item['wm-id'];
  const source = httpUrl(item.url) ?? httpUrl(item['wm-source']);
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1 || !source) return;
  const author = object(item.author);
  const profile = httpUrl(author.url) ?? source;
  const date = [item.published, item['wm-received']].find(
    (date) => typeof date === 'string' && Number.isFinite(Date.parse(date)),
  );
  if (typeof date !== 'string') return;
  const text = object(item.content).text;
  return {
    id,
    target: page.href.replace(/\/$/, ''),
    url: source.href,
    author: typeof author.name === 'string' && author.name.trim() ? author.name.slice(0, 256) : profile.hostname,
    profile: profile.href,
    date,
    text: typeof text === 'string' ? text.slice(0, 20000) : '',
    kind: typeof item['wm-property'] === 'string' ? item['wm-property'] : 'mention-of',
  };
}

const archive = cache((): unknown[] => {
  try {
    return JSON.parse(readFileSync(join(process.cwd(), 'content/webmentions.json'), 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
});

async function incoming(targets: string[]): Promise<unknown[]> {
  if (process.env.WEBMENTIONS_LIVE !== '1') return [];
  const url = new URL('https://webmention.io/api/mentions.jf2');
  for (const target of targets) {
    url.searchParams.append(targets.length === 1 ? 'target' : 'target[]', target);
  }
  url.searchParams.set('per-page', '1000');
  try {
    const response = await fetch(url, {
      next: { revalidate: 300 },
      redirect: 'error',
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) return [];
    const { children } = await response.json();
    return Array.isArray(children) ? children : [];
  } catch {
    return [];
  }
}

async function mentionsByTarget(targets: string[]) {
  const grouped = new Map(targets.map((target) => [target, new Map<number, Mention>()]));
  const requests = [];
  for (let i = 0; i < targets.length; i += 20) {
    requests.push(incoming(targets.slice(i, i + 20)));
  }
  for (const value of [...archive(), ...(await Promise.all(requests)).flat()]) {
    const mention = parseMention(value);
    if (mention) grouped.get(mention.target)?.set(mention.id, mention);
  }
  return grouped;
}

export async function getCommentCounts(entries: Entry[]) {
  const urls = entries.map(({ section, slug }) => new URL(`/${section}/${slug}`, origin).href);
  const grouped = await mentionsByTarget(urls);
  return new Map(entries.map((entry, i) => [entry, grouped.get(urls[i])?.size ?? 0]));
}

export async function getMentions(target: string) {
  const grouped = await mentionsByTarget([target]);
  return Array.from(grouped.get(target)?.values() ?? [])
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date) || a.id - b.id);
}
