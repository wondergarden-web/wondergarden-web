export function CloverIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={`${size / 16}rem`} height={`${size / 16}rem`} viewBox="0 0 28 28" aria-hidden>
      <g stroke="#5f7a34" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M13 13C6 14 2 10 4 6c2-4 9-3 9 7z" fill="#a9cf63" />
        <path d="M15 13c-1-7 3-11 7-9 4 2 3 9-7 9z" fill="#c4de7c" />
        <path d="M15 15c7-1 11 3 9 7-2 4-9 3-9-7z" fill="#8fbd50" />
        <path d="M13 15c1 7-3 11-7 9-4-2-3-9 7-9z" fill="#9cc759" />
      </g>
    </svg>
  );
}
