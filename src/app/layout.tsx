import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import Footer from '@/components/Footer';
import { origin, siteName } from '@/lib/site';
import '@/styles/fonts.css';
import './globals.css';
import '@/styles/code.css';

export const metadata: Metadata = {
  metadataBase: origin,
  title: { default: siteName, template: '%s | ' + siteName },
  description: 'Пишу про себя, фронтенд и книги.',
  manifest: '/site.webmanifest',
  icons: { icon: '/favicons/favicon.ico', apple: '/favicons/apple-touch-icon.png' },
};

const initTheme = `(function () {
  var dark = matchMedia('(prefers-color-scheme: dark)').matches;
  try {
    var saved = localStorage.getItem('theme');
    if (saved) dark = saved === 'dark';
  } catch {}
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="webmention" href={`https://webmention.io/${origin.hostname}/webmention`} />
        <script dangerouslySetInnerHTML={{ __html: initTheme }} />
        <link rel="alternate" type="application/rss+xml" href="/rss.xml" title="Блог yepstepz.io" />
        <link rel="alternate" type="application/rss+xml" href="/rss/posts" title="Посты" />
        <link rel="alternate" type="application/rss+xml" href="/rss/notes" title="Заметки" />
        <link rel="alternate" type="application/rss+xml" href="/rss/devlog" title="Девлог" />
      </head>
      <body>
        <Header />
        <main className="content container">
          <div className="h-card p-author" hidden>
            <a className="u-url p-name" href={origin.href}>
              Tatiana Leonteva
            </a>
            <span className="p-nickname">yepstepz</span>
            <img className="u-photo" src="/avatar.jpeg" alt="" width="48" height="48" />
          </div>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
