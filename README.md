# CSE Recall

**Revise every course from your CSE degree, fast.**

Live site: https://arafatsheikh098.github.io/cse-recall/

An interactive revision app for the B.Sc. in Computer Science & Engineering curriculum (University of Chittagong, 2020–22 sessions). Every course you took is condensed into a **revision + interview kit**:

| Tab | What it gives you |
|---|---|
| Overview | Why the course matters, a topic map, and what interviewers focus on |
| Notes | Short sections with diagrams, code and math. Mark each one reviewed |
| Cheat sheet | One printable page of formulas, tables and comparisons |
| Flashcards | Spaced repetition (Leitner boxes) |
| Quiz | MCQs with an explanation for every answer |
| Interview Q&A | Model answers plus the likely follow-up question |
| Problems | Exam-style numericals with hidden, verified solutions |
| Pitfalls | Common mistakes and the correct version |

Across courses: a **dashboard** (by track or by semester), **exam mode** (timed, mixed MCQs with a per-topic breakdown), **interview sprint**, **full-text search**, weak-topic tracking and bookmarks. Progress is stored in your browser; export/import it from the Progress page.

## Run it

```bash
npm install
npm run dev          # http://localhost:4321 (search needs a production build)
npm run build        # static site in dist/ + Pagefind search index
npm run preview
```

## Quality checks

```bash
npm run lint:content   # catches MDX syntax traps ({, }, < in prose) and YAML syntax errors
npm run check          # TypeScript + Astro type check
npm run build          # Zod schemas validate every course file
npm run check:pages    # with `npm run preview` running: visits every page in your installed
                       # Chrome and reports JS errors, broken diagrams/math, dead links
```

## Deploy (GitHub Pages)

Push to `main` on GitHub and enable **Settings → Pages → Source: GitHub Actions**. `.github/workflows/deploy.yml` lints, type-checks, builds with the right base path, and publishes.

## Course status

The full catalog (32 modules) lives in `src/data/catalog.ts`. All 32 modules have content.

- ✅ Data Structures · Operating Systems · Database Systems (pilot)
- ✅ Batch A: Algorithms · Object-Oriented Programming · Computer Networks · Structured Programming in C · Software Engineering & Design Patterns
- ✅ Batch B: Discrete Mathematics · Theory of Computation · Compilers · Graph Theory · Probability & Statistics · Linear Algebra · Numerical Methods
- ✅ Batch C: Digital Logic · Computer Architecture · Microprocessors · Data Communication · Intro to CS
- ✅ Batch D: Artificial Intelligence · Machine Learning · Digital Image Processing · Computer Vision · NLP · Computer Graphics · Modeling & Simulation
- ✅ Batch E: Information Security · Cryptography & Network Security · Distributed & Cloud Computing · Web Engineering · Mobile App Development

## Adding or editing a course

Content lives in `src/content/courses/<slug>/`, where `<slug>` matches an entry in `src/data/catalog.ts`:

```
<slug>/
  index.mdx          # Overview body + frontmatter: summary, prereqs[], focus[], pitfalls[{mistake, fix}]
  notes/NN-name.mdx  # frontmatter: title, order
  cheatsheet.mdx
  problems.mdx       # use <Solution>…</Solution> around answers
  flashcards.yaml    # cards: [{ q, a, tags }]
  quiz.yaml          # questions: [{ q, options[], answer (0-based), explanation, difficulty, tags }]
  interview.yaml     # questions: [{ q, a, followUp?, tags }]
```

Every file is optional except `index.mdx`; tabs appear only for files that exist.

Authoring rules (the build enforces most of them):

- **MDX prose**: `{`, `}` and `<` are parsed as JSX. Put them in `code`, in `$math$`, or reword. `npm run lint:content` finds them.
- **YAML**: use block scalars (`a: |-`) for any text containing `: `, quotes or `#`. Quote option strings that start with a digit or contain `:` or `,`. Every quiz question has exactly 4 options (the linter checks this).
- **Math**: `$inline$` and `$$display$$` (KaTeX) in notes and in YAML text.
- **Diagrams**: `<Mermaid code={`graph LR; A-->B`} caption="…" />`. Quote node labels that contain `|`, `(` or `:` (e.g. `A["x | y"]`).
- **Callouts**: `<Callout type="tip|warn|interview|exam" title="…">…</Callout>`.
- **Accuracy**: verify every numerical answer, complexity and SQL result (run it). Quiz explanations must say *why*.

Progress keys come from a hash of each question's text, so editing a question's wording resets its progress. That's intended.

## Tech

Astro 7 (static) · React islands · MDX · Tailwind CSS 4 · KaTeX · Mermaid · Expressive Code · Pagefind · Zod-validated content collections.
