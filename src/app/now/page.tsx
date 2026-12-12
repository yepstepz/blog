import { getPage } from '@/lib/content';
import { metadataFor } from '@/lib/site';
import { Mdx } from '@/components/Mdx';

export const metadata = metadataFor('Я сейчас', '/now', 'Что я делаю сейчас?');

export default function Now() {
  const {
    data: { date },
    content,
  } = getPage('now');
  return (
    <div className="page__content block-article h-entry">
      <h1 className="p-name">Что я делаю сейчас?</h1>
      <i>
        Последнее обновление{' '}
        <time className="dt-published" dateTime={date}>
          {date}
        </time>
      </i>
      <div className="e-content">
        <Mdx source={content} />
      </div>
    </div>
  );
}
