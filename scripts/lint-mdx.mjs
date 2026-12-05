// Flags characters that MDX parses as JSX/expressions when they appear in prose:
// a bare `{` / `}` or a `<` that isn't the start of a tag. Code, math and
// component props are skipped. Run: npm run lint:content
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../src/content/courses/', import.meta.url).pathname;
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f);
  statSync(p).isDirectory() ? walk(p) : p.endsWith('.mdx') && files.push(p);
});
walk(root);

let problems = 0;
for (const file of files) {
  let src = readFileSync(file, 'utf8');
  // Blank out regions that MDX doesn't treat as prose, keeping line numbers.
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  src = src
    .replace(/^---\n[\s\S]*?\n---\n/, blank)                // frontmatter
    .replace(/^([ \t]*)(```|~~~)[\s\S]*?^\1\2/gm, blank)          // fenced code
    .replace(/\$\$[\s\S]*?\$\$/g, blank)                      // block math
    .replace(/\$[^$\n]+\$/g, blank)                           // inline math
    .replace(/`[^`\n]+`/g, blank)                             // inline code
    .replace(/=\{`[\s\S]*?`\}/g, blank)                      // template-literal props, e.g. code={`...`}
    .replace(/<[A-Z][\w.]*(\s[^>]*?)?\/?>/gs, blank)          // component tags
    .replace(/<\/[A-Za-z][\w.]*>/g, blank);                    // closing tags
  src.split('\n').forEach((line, i) => {
    const bad = line.match(/[{}]|<(?![A-Za-z/!])/);
    if (bad) {
      problems++;
      console.log(`${file.replace(root, '')}:${i + 1}:${bad.index + 1}  "${bad[0]}" in prose → wrap in \`code\`, $math$, or escape (\\{ or &lt;)`);
    }
  });
}
if (problems) {
  console.log(`\n${problems} problem(s).`);
  process.exit(1);
}
console.log(`MDX lint: ${files.length} files OK`);
