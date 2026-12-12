'use client';

import { useState, type CSSProperties } from 'react';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import styles from './Gallery.module.css';

type Picture = {
  src: string;
  alt?: string;
  aspectRatio?: string;
  width?: string;
  height?: string;
  flexGrow?: number;
  style?: CSSProperties;
};

export function Gallery({ images }: { images: Picture[] }) {
  const [index, setIndex] = useState(-1);
  return (
    <div className={styles.gallery}>
      {images.map(({ src, alt, aspectRatio, width, height, flexGrow, style }, i) => (
        <button
          type="button"
          className={styles.photo}
          key={src}
          aria-label={alt || 'Открыть изображение'}
          style={{ flexGrow }}
          onClick={() => setIndex(i)}
        >
          <img
            src={src}
            alt={alt ?? ''}
            loading="lazy"
            style={{
              aspectRatio: aspectRatio || (width && height ? width + '/' + height : undefined),
              ...style,
            }}
          />
        </button>
      ))}
      <Lightbox
        index={Math.max(index, 0)}
        open={index >= 0}
        close={() => setIndex(-1)}
        slides={images.map(({ src, alt }) => ({ src, alt }))}
        carousel={{ finite: images.length === 1 }}
        labels={{ Close: 'Закрыть', Previous: 'Назад', Next: 'Вперёд' }}
      />
    </div>
  );
}
