## Project

CSE Recall: an Astro 7 static site for revising a CSE degree's courses. See README.md for structure and authoring rules.

## Before finishing any change

```
npm run lint:content && npm run check && npm run build
npx astro preview --port 4321   # in background
npm run check:pages
```

All four must pass. Verify numerical answers (scheduling, hashing, normalization, etc.) and SQL results by running them, not by reasoning alone.

## Development

When starting the dev server, use background mode: `astro dev --background` (manage with `astro dev stop|status|logs`).

## Documentation

Full documentation: https://docs.astro.build. Note that Astro 7 uses the Sätteri Markdown processor by default; this project configures `unified()` from `@astrojs/markdown-remark` in `astro.config.mjs` so remark-math, rehype-katex and Expressive Code work.
