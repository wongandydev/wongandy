import type { Tok } from '../config';

/** Maps a token type to its Xcode-dark syntax class (see global.css .tok-*). */
export const TOKCLASS: Record<string, string> = {
  kw: 'tok-kw', type: 'tok-type', prop: 'tok-prop',
  str: 'tok-str', num: 'tok-num', com: 'tok-com', fn: 'tok-fn', pl: '',
};

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** Server-renders a tokenized snippet as line-numbered, highlighted HTML. */
export const renderCode = (code: Tok[][]) =>
  code
    .map((line, i) => {
      const ln = `<span class="ln">${i + 1}</span>`;
      const toks = line
        .map(([t, txt]) => `<span class="${TOKCLASS[t] ?? ''}">${esc(txt)}</span>`)
        .join('');
      return ln + toks;
    })
    .join('\n');
