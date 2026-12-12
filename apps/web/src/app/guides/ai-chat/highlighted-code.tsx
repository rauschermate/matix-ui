'use client';

import { Suspense, use } from 'react';
import type { HighlighterCore } from 'shiki/core';
import { CodeBlock } from '@matixui/components/code-block';

let highlighter: Promise<HighlighterCore> | undefined;

// The first code block loads Shiki. The page bundle does not include it. The
// JavaScript regex engine needs no WebAssembly file.
function loadHighlighter() {
  highlighter ??= Promise.all([import('shiki/core'), import('shiki/engine/javascript')]).then(
    ([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
      createHighlighterCore({
        themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
        langs: [
          import('shiki/langs/tsx.mjs'),
          import('shiki/langs/typescript.mjs'),
          import('shiki/langs/jsx.mjs'),
          import('shiki/langs/javascript.mjs'),
          import('shiki/langs/json.mjs'),
          import('shiki/langs/css.mjs'),
          import('shiki/langs/shellscript.mjs'),
          import('shiki/langs/python.mjs'),
        ],
        engine: createJavaScriptRegexEngine(),
      }),
  );
  return highlighter;
}

export function HighlightedCode({ code, lang }: { code: string; lang?: string }) {
  const plain = <CodeBlock.Content>{code}</CodeBlock.Content>;
  if (!lang) return plain;
  return (
    <Suspense fallback={plain}>
      <Tokens code={code} lang={lang} />
    </Suspense>
  );
}

function Tokens({ code, lang }: { code: string; lang: string }) {
  const shiki = use(loadHighlighter());
  if (!shiki.getLoadedLanguages().includes(lang)) {
    return <CodeBlock.Content>{code}</CodeBlock.Content>;
  }

  const { tokens } = shiki.codeToTokens(code, {
    lang,
    themes: { light: 'github-light', dark: 'github-dark' },
    // CodeBlock.Root sets the color-scheme that picks one of the two colors.
    defaultColor: 'light-dark()',
  });

  return (
    <CodeBlock.Content>
      {tokens.map((line, i) => (
        <CodeBlock.Line key={i}>
          {line.map((token, j) => (
            <span key={j} style={token.htmlStyle}>
              {token.content}
            </span>
          ))}
        </CodeBlock.Line>
      ))}
    </CodeBlock.Content>
  );
}
