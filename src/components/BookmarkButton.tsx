import { toggleBookmark, useProgress } from '../lib/progress';

export default function BookmarkButton({ bookmarkKey, title, href }: { bookmarkKey: string; title: string; href: string }) {
  const p = useProgress();
  const on = !!p.bookmarks[bookmarkKey];
  return (
    <button
      type="button"
      className="btn-ghost no-print"
      aria-pressed={on}
      onClick={() => toggleBookmark(bookmarkKey, title, href)}
    >
      <svg className="size-4" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} aria-hidden>
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
      {on ? 'Bookmarked' : 'Bookmark'}
    </button>
  );
}
