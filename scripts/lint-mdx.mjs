// Content linter. Run: npm run lint:content
// 1. MDX: flags characters that MDX parses as JSX/expressions when they appear
//    in prose: a bare `{` / `}` or a `<` that isn't the start of a tag. Code,
//    math and component props are skipped.
// 2. YAML: parses every flashcard/quiz/interview file so syntax errors (such as
//    an unquoted "key: value" inside a question) are reported with a line number.
//    MDX frontmatter is parsed the same way, and quiz questions must have
//    exactly 4 options, each a string.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const root = new URL('../src/content/courses/', import.meta.url).pathname;
const files = [];
const yamlFiles = [];
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f);
  if (statSync(p).isDirectory()) walk(p);
  else if (p.endsWith('.mdx')) files.push(p);
  else if (p.endsWith('.yaml')) yamlFiles.push(p);
});
walk(root);

let problems = 0;
const yamlError = (file, e, lineOffset = 0) => {
  problems++;
  const pos = e.linePos?.[0];
  const where = pos ? `${pos.line + lineOffset}:${pos.col}` : '?';
  console.log(`${file.replace(root, '')}:${where}  YAML: ${e.message.split('\n')[0]} → quote the text or use a |- block scalar`);
};

for (const file of files) {
  let src = readFileSync(file, 'utf8');
  const fm = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (fm) {
    try { parse(fm[1]); } catch (e) { yamlError(file, e, 1); }
  }
  // Blank out regions that MDX doesn't treat as prose, keeping line numbers.
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  src = src
    .replace(/^---\n[\s\S]*?\n---\n/, blank)                // frontmatter
    .replace(/^([ \t]*)(```|~~~)[\s\S]*?^\1\2/gm, blank)          // fenced code
    .replace(/`[^`\n]+`/g, blank)                             // inline code (before math: a $ inside code isn't a delimiter)
    .replace(/\$\$[\s\S]*?\$\$/g, blank)                      // block math
    .replace(/\$[^$\n]+\$/g, blank)                           // inline math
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
for (const file of yamlFiles) {
  let data;
  try { data = parse(readFileSync(file, 'utf8')); } catch (e) { yamlError(file, e); continue; }
  // Project convention: every MCQ has exactly 4 options. A different count almost
  // always means an unquoted option containing a comma was split in two.
  if (file.endsWith('quiz.yaml')) {
    (data?.questions ?? []).forEach((q, i) => {
      if (q.options?.length !== 4) {
        problems++;
        console.log(`${file.replace(root, '')}  question ${i + 1}: ${q.options?.length} options, expected 4 → quote any option that contains a comma`);
      }
      // A bare number or boolean (1, 0.5, yes) is parsed as a non-string and fails the schema.
      (q.options ?? []).forEach((o, j) => {
        if (typeof o !== 'string') {
          problems++;
          console.log(`${file.replace(root, '')}  question ${i + 1}, option ${j + 1}: ${JSON.stringify(o)} is not a string → quote it`);
        }
      });
    });
  }
}

if (problems) {
  console.log(`\n${problems} problem(s).`);
  process.exit(1);
}
console.log(`Content lint: ${files.length} MDX + ${yamlFiles.length} YAML files OK`);
