import { getEntries, newestFirst } from './content';
import { feedTitles, getFeedNotes, type Feed } from './note-feeds';
import { origin, siteName } from './site';

function escapeXml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

const titles = { ...feedTitles, posts: 'Посты' };

export function rss(section?: 'posts' | Feed) {
  const title = section ? titles[section] : siteName;
  const entries = !section
    ? [...getEntries('posts'), ...getEntries('notes')].sort(newestFirst)
    : section === 'posts' ? getEntries('posts') : getFeedNotes(section);
  const items = entries.map((entry) => {
    const url = escapeXml(new URL(`/${entry.section}/${entry.slug}`, origin).href);
    return `<item>
      <title>${escapeXml(entry.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(entry.date).toUTCString()}</pubDate>
      <description>${escapeXml(entry.description)}</description>
    </item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel>
      <title>${title}</title>
      <link>${new URL(section || '/', origin).href}</link>
      <description>${section === 'devlog' ? feedTitles.devlog : siteName + ' — про себя, фронтенд и книги.'}</description>
      <language>ru</language>
      ${items.join('\n')}
    </channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
