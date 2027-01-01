import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";

export type ProblemAction = {
  label: string;
  path: string;
  /** 기록 남기기 버튼 옆에 크게 내놓을 동작 */
  isMain?: boolean;
  onPick: () => void;
};

type ProblemMenuProps = {
  title: string;
  problemId: string;
  /** 옮기기 동작. 옮길 수 없는 문제면 비어 있습니다. */
  actions: ProblemAction[];
};

const ITEM =
  "flex min-h-12 focus-inset w-full items-center gap-3 px-4 text-left whitespace-nowrap hover:bg-soft";

/** 문제 카드의 … 버튼과 그 메뉴 */
export function ProblemMenu({ title, problemId, actions }: ProblemMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className={`relative -m-2.5 ${isOpen ? "z-20" : "z-10"}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${title} 메뉴`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="grid size-11 place-items-center rounded-full hover:bg-soft"
      >
        <Icon path="M5 12h.01M12 12h.01M19 12h.01" width={4} />
      </button>
      {isOpen && (
        <ul className="absolute top-full right-0 overflow-hidden rounded-control border-(length:--outline-width) border-outline surface py-1 shadow-float">
          {actions.map(({ label, path, onPick }) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onPick();
                }}
                className={ITEM}
              >
                <Icon path={path} />
                {label}
              </button>
            </li>
          ))}
          <li>
            <Link href={`/study/problems/${problemId}`} className={ITEM}>
              <Icon path="M6 3.5h9l4 4v13H6zM9.5 12h6M9.5 16h6" />
              문제 상세 보기
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}

export function Icon({ path, width = 2.2 }: { path: string; width?: number }): ReactNode {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <path
        d={path}
        stroke="currentColor"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
