export function CheckMark({ isDone }: { isDone: boolean }) {
  return (
    <span
      role="img"
      aria-label={isDone ? "완료" : "미완료"}
      className={`check-mark grid size-6 shrink-0 place-items-center rounded-full border-2 ${isDone ? "border-done bg-done text-on-done" : "border-muted"}`}
    >
      {isDone && (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M3 7l3 3 5-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}
