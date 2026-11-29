type P = React.SVGProps<SVGSVGElement>;

// (tidak dipakai lagi di navbar, dibiarkan supaya import lain tidak putus)
export function LibraryIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true" {...props}>
      <rect x="3" y="3" width="3" height="18" rx="1" />
      <rect x="9" y="3" width="3" height="18" rx="1" />
      <path d="M15.2 4.4a1 1 0 0 1 1.3-.6l3.5 1.4a1 1 0 0 1 .6 1.3l-5.1 14a1 1 0 0 1-1.3.6l-3.5-1.4a1 1 0 0 1-.6-1.3z" />
    </svg>
  );
}

// Ikon koleksi baru: folder
export function CollectionIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.9a2 2 0 0 1 1.5.7L12.4 6.5H18.5A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />
    </svg>
  );
}

export function BookmarkIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M6 3h12a1 1 0 0 1 1 1v17.2a.5.5 0 0 1-.8.4L12 17.2l-6.2 4.4a.5.5 0 0 1-.8-.4V4a1 1 0 0 1 1-1z" />
    </svg>
  );
}

export function SearchIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function CloseIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" {...props}>
      <path d="M5 5l14 14M19 5 5 19" />
    </svg>
  );
}

export function BellIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M6 9a6 6 0 1 1 12 0c0 6 2 7.5 2 7.5H4S6 15 6 9z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </svg>
  );
}
