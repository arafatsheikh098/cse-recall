/** Renders build-time-generated HTML (our own content, never user input). */
export default function Html({ html, className = '', inline = false }: { html: string; className?: string; inline?: boolean }) {
  const Tag = inline ? 'span' : 'div';
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
