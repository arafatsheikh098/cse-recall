// Components available inside every course .mdx file without importing them.
import Mermaid from './Mermaid.astro';
import Solution from './Solution.astro';
import Callout from './Callout.astro';

export const mdxComponents = { Mermaid, Solution, Callout };
