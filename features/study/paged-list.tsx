"use client";

import { useRef, useState, type ReactNode } from "react";

const PAGE_SIZE = 3;

/** 세 개씩 보여 주고, 더 있으면 옆으로 넘겨 보는 목록입니다. 손가락으로 밀어도 넘어갑니다. */
export function PagedList({ title, children }: { title: string; children: ReactNode[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrolled, setPage] = useState(0);
  const pages = Array.from({ length: Math.ceil(children.length / PAGE_SIZE) }, (_, i) =>
    children.slice(i * PAGE_SIZE, (i + 1) * PAGE_SIZE),
  );
  const page = Math.min(scrolled, pages.length - 1);

  function moveTo(next: number) {
    const track = trackRef.current;
    track?.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
  }

  return (
    <section className="min-w-0">
      <div className="mb-1 flex min-h-10 items-center justify-between gap-3">
        <h2 className="text-heading">
          {title} <span className="text-caption text-muted">{children.length}</span>
        </h2>
        {pages.length > 1 && (
          <div className="flex items-center gap-1">
            <PageButton
              label={`${title} 이전`}
              path="M10 3 5 8l5 5"
              disabled={page === 0}
              onClick={() => moveTo(page - 1)}
            />
            <span aria-live="polite" className="min-w-10 text-center text-caption tabular-nums">
              {page + 1}/{pages.length}
            </span>
            <PageButton
              label={`${title} 다음`}
              path="m6 3 5 5-5 5"
              disabled={page === pages.length - 1}
              onClick={() => moveTo(page + 1)}
            />
          </div>
        )}
      </div>
      <div
        ref={trackRef}
        className="paged-track"
        onScroll={({ currentTarget: track }) =>
          setPage(Math.round(track.scrollLeft / track.clientWidth))
        }
      >
        {pages.map((rows, i) => (
          <ul key={i} inert={i !== page} className="grid content-start gap-2.5">
            {rows}
          </ul>
        ))}
      </div>
    </section>
  );
}

type PageButtonProps = { label: string; path: string; disabled: boolean; onClick: () => void };

function PageButton({ label, path, disabled, onClick }: PageButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-10 place-items-center rounded-full disabled:opacity-30"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={path} />
      </svg>
    </button>
  );
}
