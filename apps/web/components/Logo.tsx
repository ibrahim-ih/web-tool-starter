/**
 * Brand mark (the same drawing as app/icon.svg). A filled tile, so it reads on light and dark
 * backgrounds alike. Decorative: the name is next to it. Never mirrored in RTL.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={className}>
      <rect width="64" height="64" rx="14" fill="#4f46e5" />
      <rect x="16" y="16" width="32" height="32" rx="8" fill="none" stroke="#fff" strokeWidth="4" />
      <circle cx="32" cy="32" r="5" fill="#fff" />
    </svg>
  );
}
