import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';

// Read the PostgreSQL text dump as data. Ignore accounts, drafts and version history.
const [file, dest = 'content/notes'] = process.argv.slice(2);
if (!file) throw new Error('Usage: node scripts/import-notes.mjs blog_clean.sql [directory]');
const sql = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const escapes = { t: '\t', n: '\n', r: '\r', '\\': '\\' };

function decode(value) {
  if (value === '\\N') return null;
  return value.replace(/\\(.)/g, (pair, ch) => {
    if (!Object.hasOwn(escapes, ch)) throw new Error('Unsupported COPY escape ' + pair);
    return escapes[ch];
  });
}

function table(name) {
  const block = sql.split('COPY public.' + name + ' (')[1]?.split('\n\\.')[0];
  if (!block) throw new Error('Missing table ' + name);
  const [header, ...rows] = block.split('\n');
  const keys = header.split(') FROM stdin;')[0].replaceAll('"', '').split(', ');
  return rows.map((line) => {
    const values = line.split('\t');
    if (keys.length !== values.length) throw new Error('Invalid row in ' + name);
    return Object.fromEntries(keys.map((key, index) => [key, decode(values[index])]));
  });
}

const tags = new Map(table('tags').map((t) => [t.id, t.slug]));
const relations = table('notes_rels').sort((a, b) => a.order - b.order);
const replies = table('notes_blocks_reply');
const socials = new Map(table('socials').map((s) => [s.id, s.title]));
const messages = table('notes_blocks_social_message');

function escapeText(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('{', '&#123;')
    .replace(/[\\`*_[\]]/g, '\\$&');
}

function render(node) {
  const body = node.children?.map(render).join('') || '';
  switch (node.type) {
    case 'text': {
      const text = escapeText(node.text);
      switch (node.format) {
        case 0:
          return text;
        case 1:
          return '**' + text + '**';
        case 2:
          return '*' + text + '*';
        case 16:
          return '`' + node.text + '`';
        default:
          throw new Error('Unknown text format ' + node.format);
      }
    }
    case 'link': {
      const href = node.fields.url.replace(/^https:\/\/yepstepz\.io\//, '/');
      if (!/^(https?:\/\/|\/)/.test(href)) throw new Error('Check link ' + href);
      if (node.fields.newTab) {
        return `<a href=${JSON.stringify(href)} target="_blank" rel="noopener noreferrer">${body}</a>`;
      }
      return `[${body}](${href})`;
    }
    case 'paragraph':
      return body;
    case 'heading':
      return '#'.repeat(Number(node.tag[1])) + ' ' + body;
    case 'quote':
      return '> ' + body;
    case 'list':
      return body.trimEnd();
    case 'listitem':
      return '- ' + body + '\n';
    case 'block': {
      const f = node.fields;
      if (f.blockType === 'code') return ['```' + f.language, f.code, '```'].join('\n');
      if (f.blockType === 'image') {
        const src = new URL(f.link).pathname.split('/blog')[1];
        if (!src || !existsSync(join('public', src))) throw new Error('Missing ' + f.link);
        return `<figure><img src="${src}" alt="${escapeText(f.alt)}" /><figcaption className="img__caption">${escapeText(f.caption)}</figcaption></figure>`;
      }
    }
    default:
      throw new Error('Unknown node type ' + node.type);
  }
}

const notes = table('notes').filter((note) => note._status === 'published');
const results = new Map();
for (const note of notes) {
  if (!/^[\w-]+$/.test(note.slug) || results.has(note.slug))
    throw new Error('Check slug ' + note.slug);
  const data = {
    title: note.title_text,
    showTitle: note.title_visibility === 't',
    date: new Date(note.old_date || note.created_at).toISOString(),
    lastEdit: new Date(note.updated_at).toISOString(),
    tags: relations
      .filter((r) => r.parent_id === note.id && r.path === 'tags')
      .map((r) => tags.get(r.tags_id)),
    published: true,
  };
  if (data.tags.some((tag) => !tag)) throw new Error('Missing tag for ' + note.slug);
  const reply = replies.find((r) => r._parent_id === note.id);
  if (reply) data.reply = { title: reply.reply_cite_title, url: reply.reply_url };
  const msg = messages.find((m) => m._parent_id === note.id && m.syndicated_to);
  if (msg) data.syndication = { title: socials.get(msg.social_entity_id), url: msg.syndicated_to };

  const paragraphs = JSON.parse(note.content).root.children.map(render).filter(Boolean);
  if (paragraphs.length > 5) paragraphs.splice(5, 0, '{/* more */}');
  results.set(note.slug, matter.stringify(paragraphs.join('\n\n'), data));
}

for (const [slug, content] of results) {
  const path = join(dest, slug + '.mdx');
  if (existsSync(path) && readFileSync(path, 'utf8') !== content)
    throw new Error('Refusing to overwrite ' + path);
}
for (const [slug, content] of results) writeFileSync(join(dest, slug + '.mdx'), content);
console.log(`Imported ${results.size} published notes.`);
