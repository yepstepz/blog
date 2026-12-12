import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import type { ComponentProps } from 'react';
import remarkGfm from 'remark-gfm';
import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import { Gallery } from './Gallery';

const languages: Record<string, string> = {
  shell: 'bash',
  sh: 'bash',
  ts: 'typescript',
  js: 'javascript',
};

function Code({ className, children, ...props }: ComponentProps<'code'>) {
  const ext = className?.replace('language-', '').split('.').pop()?.toLowerCase();
  if (!ext || typeof children !== 'string') return <code {...props}>{children}</code>;
  const language = languages[ext] || ext;
  const grammar = Prism.languages[language];
  if (!grammar) return <code>{children}</code>;
  return (
    <code
      className={className}
      dangerouslySetInnerHTML={{ __html: Prism.highlight(children, grammar, language) }}
    />
  );
}

// Source comes exclusively from the author's local MDX files.
export async function Mdx({ source }: { source: string }) {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    remarkRehypeOptions: { footnoteLabel: 'Сноски' },
  });
  return <Content components={{ Gallery, code: Code }} />;
}
