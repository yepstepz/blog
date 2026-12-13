import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type Mention = {
  id: number;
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

function parseMention(value: unknown, target: string): Mention | undefined {
  const item = object(value);
  if (item['wm-private'] !== undefined && item['wm-private'] !== false) return;
  const page = httpUrl(item['wm-target']);
  if (!page) return;
  page.hash = '';
  if (page.href.replace(/\/$/, '') !== target) return;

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
    url: source.href,
    author: typeof author.name === 'string' && author.name.trim() ? author.name.slice(0, 256) : profile.hostname,
    profile: profile.href,
    date,
    text: typeof text === 'string' ? text.slice(0, 20000) : '',
    kind: typeof item['wm-property'] === 'string' ? item['wm-property'] : 'mention-of',
  };
}

function archive(): unknown[] {
  try {
    return JSON.parse(readFileSync(join(process.cwd(), 'content/webmentions.json'), 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

async function incoming(target: string): Promise<unknown[]> {
  if (process.env.WEBMENTIONS_LIVE !== '1') return [];
  const url = new URL('https://webmention.io/api/mentions.jf2');
  url.searchParams.set('target', target);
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

export async function getMentions(target: string) {
  const byId = new Map<number, Mention>();
  for (const value of [...archive(), ...await incoming(target)]) {
    const mention = parseMention(value, target);
    if (mention) byId.set(mention.id, mention);
  }
  return [...byId.values()].sort((a, b) => Date.parse(a.date) - Date.parse(b.date) || a.id - b.id);
}
