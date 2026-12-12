import { getEntries, newestFirst } from './content';
import { origin, siteName } from './site';

function escapeXml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function rss(section?: 'posts' | 'notes') {
  const title = section === 'posts' ? 'Посты' : section === 'notes' ? 'Заметки' : siteName;
  const entries = section
    ? getEntries(section)
    : [...getEntries('posts'), ...getEntries('notes')].sort(newestFirst);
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
      <description>${siteName} — про себя, фронтенд и книги.</description>
      <language>ru</language>
      ${items.join('\n')}
    </channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
