// Build-time Markdown -> HTML for the YAML-based content (flashcards, quiz, interview).
// Supports GFM, `code`, fenced code and KaTeX math ($inline$ and $$block$$).
import { Marked, type TokenizerAndRendererExtension } from 'marked';
import katex from 'katex';

const blockMath: TokenizerAndRendererExtension = {
  name: 'blockMath',
  level: 'block',
  start: (src) => src.indexOf('$$'),
  tokenizer(src) {
    const m = /^\$\$([\s\S]+?)\$\$/.exec(src);
    if (m) return { type: 'blockMath', raw: m[0], text: m[1].trim() };
  },
  renderer: (t) => katex.renderToString(t.text, { displayMode: true, throwOnError: false }),
};

const inlineMath: TokenizerAndRendererExtension = {
  name: 'inlineMath',
  level: 'inline',
  start: (src) => src.indexOf('$'),
  tokenizer(src) {
    const m = /^\$(?!\s)((?:\\\$|[^$\n])+?)\$/.exec(src);
    if (m) return { type: 'inlineMath', raw: m[0], text: m[1] };
  },
  renderer: (t) => katex.renderToString(t.text, { throwOnError: false }),
};

const marked = new Marked({ gfm: true, breaks: false });
marked.use({ extensions: [blockMath, inlineMath] });

export const mdBlock = (src: string) => marked.parse(src, { async: false }) as string;
export const mdInline = (src: string) => marked.parseInline(src, { async: false }) as string;

/** Stable short id from text (FNV-1a), used to key progress for cards/questions. */
export function hashId(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}
