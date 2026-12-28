export function CastleIcon({ size = 46 }: { size?: number }) {
  return (
    <svg width={`${size / 16}rem`} height={`${size / 16}rem`} viewBox="0 0 64 64" aria-hidden>
      <path
        d="M12 58V32h10v26zM42 58V32h10v26zM22 58V38h20v20zM27 40V18h10v22z"
        fill="var(--castle-wall, #fff)"
      />
      <path
        d="M10 33l7-14 7 14zM40 33l7-14 7 14zM25 19l7-15 7 15zM21 39l11-9 11 9zM28 58v-7a4 4 0 018 0v7z"
        fill="var(--castle-roof, currentColor)"
      />
    </svg>
  );
}
