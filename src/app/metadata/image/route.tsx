import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export async function GET(request: Request) {
  const title = new URL(request.url).searchParams.get('title')?.slice(0, 150) || 'yepstepz.io';
  const [font, logo, rss] = await Promise.all([
    readFile(join(process.cwd(), 'src/fonts/Inter-Bold.ttf')),
    readFile(join(process.cwd(), 'public/title-image.png'), 'base64'),
    readFile(join(process.cwd(), 'public/rss-logo.png'), 'base64'),
  ]);
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundImage: 'radial-gradient(circle, white, #f0e5ff)',
        padding: '90px 48px',
        color: '#a36fe6',
        textAlign: 'center',
        fontFamily: 'Inter',
        fontSize: title.length > 95 ? 50 : 64,
        fontWeight: 700,
      }}
    >
      <img
        src={'data:image/png;base64,' + logo}
        width={80}
        height={80}
        style={{ position: 'absolute', top: 30, left: 30, borderRadius: '50%' }}
        alt=""
      />
      {title}
      <img
        src={'data:image/png;base64,' + rss}
        width={30}
        height={30}
        style={{ position: 'absolute', bottom: 30, right: 30 }}
        alt=""
      />
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [{ name: 'Inter', data: new Uint8Array(font).buffer, weight: 700 }],
    },
  );
}
