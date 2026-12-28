"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { DESIGN_COOKIE, DESIGNS, type Design } from "./design";
import { DesignIcon } from "./design-icon";

const ONE_YEAR = 60 * 60 * 24 * 365;

// 메뉴 버튼을 누르면 둘레에 디자인 버전 동그라미가 나옵니다. PC는 오른쪽 아래, 폰은 오른쪽 위에 있습니다.
// 고른 버전은 이 브라우저의 쿠키에 남습니다.
export function DesignSwitch({ current }: { current: Design }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [selected, select] = useOptimistic(current);
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function closeOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  function change(design: Design) {
    startTransition(() => {
      select(design);
      document.cookie = `${DESIGN_COOKIE}=${design}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
      router.refresh();
    });
  }

  return (
    <div ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={isOpen ? "디자인 메뉴 닫기" : "디자인 메뉴 열기"}
        aria-expanded={isOpen}
        aria-controls="design-menu"
        onClick={() => setIsOpen(!isOpen)}
        className="design-menu-button"
      >
        <svg width="1.5rem" height="1.5rem" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d={isOpen ? "M6 6l12 12M18 6L6 18" : "M4 6.5h16M4 12h16M4 17.5h16"}
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <div
        id="design-menu"
        role="group"
        aria-label="디자인 버전"
        data-open={isOpen || undefined}
        className="design-menu"
      >
        {DESIGNS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={selected === id}
            data-id={id}
            onClick={() => {
              change(id);
              setIsOpen(false);
              buttonRef.current?.focus();
            }}
            className="design-menu-item"
          >
            <DesignIcon design={id} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
