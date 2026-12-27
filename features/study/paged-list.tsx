"use client";

import { useRef, useState, type ReactNode } from "react";

type PagedListProps = {
  title: string;
  /** 한 쪽에 보여 줄 개수 */
  pageSize?: number;
  children: ReactNode[];
};

/** 몇 개씩 보여 주고, 더 있으면 옆으로 넘겨 보는 목록입니다. 손가락으로 밀어도 넘어갑니다. */
export function PagedList({ title, pageSize = 3, children }: PagedListProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrolled, setPage] = useState(0);
  const pages = Array.from({ length: Math.ceil(children.length / pageSize) }, (_, i) =>
    children.slice(i * pageSize, (i + 1) * pageSize),
  );
  const page = Math.min(scrolled, pages.length - 1);

  function moveTo(next: number) {
    const track = trackRef.current;
    track?.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
  }

  return (
    <section className="@container min-w-0">
      <div className="mb-1 flex min-h-10 items-center justify-between gap-3">
        <h2 className="text-heading">
          {title} <span className="text-caption text-muted">{children.length}</span>
        </h2>
        {pages.length > 1 && (
          <PageTurner label={title} page={page} count={pages.length} onTurn={moveTo} />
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

type PageTurnerProps = {
  label: string;
  page: number;
  count: number;
  onTurn: (page: number) => void;
};

/** 앞뒤로 넘기는 버튼과 지금 쪽 번호입니다. */
export function PageTurner({ label, page, count, onTurn }: PageTurnerProps) {
  return (
    <div className="flex items-center gap-1">
      <PageButton
        label={`${label} 이전`}
        path="M10 3 5 8l5 5"
        disabled={page === 0}
        onClick={() => onTurn(page - 1)}
      />
      <span aria-live="polite" className="min-w-10 text-center text-caption tabular-nums">
        {page + 1}/{count}
      </span>
      <PageButton
        label={`${label} 다음`}
        path="m6 3 5 5-5 5"
        disabled={page === count - 1}
        onClick={() => onTurn(page + 1)}
      />
    </div>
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
