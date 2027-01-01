"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { DESIGN_COOKIE, DESIGNS, type Design } from "./design";
import { DesignIcon } from "./design-icon";
import { markSwitched } from "./switch-time";

const ONE_YEAR = 60 * 60 * 24 * 365;
/** 새 디자인을 이보다 오래 기다리게 되면 페이드를 먼저 끝냅니다. */
const MAX_WAIT_MS = 2500;
/** 새 정원이 캔버스에 처음 그려질 때까지 기다리는 시간 */
const PAINT_MS = 120;

// 오른쪽 위의 메뉴 버튼을 누르면 둘레에 디자인 버전 동그라미가 나옵니다.
// 고른 버전은 이 브라우저의 쿠키에 남습니다.
export function DesignSwitch({ current }: { current: Design }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [selected, select] = useOptimistic(current);
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const onArrive = useRef<(() => void) | null>(null);

  // 서버가 새 디자인을 보내서 화면이 바뀌면 기다리던 페이드를 이어 갑니다.
  useEffect(() => {
    onArrive.current?.();
    onArrive.current = null;
  }, [current]);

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
    if (design === current) return;
    document.cookie = `${DESIGN_COOKIE}=${design}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
    const refresh = () =>
      startTransition(() => {
        select(design);
        router.refresh();
      });

    markSwitched();
    if (!document.startViewTransition) return refresh();
    // 지금 화면을 그대로 두었다가, 새 화면이 다 그려지면 서로 겹치며 천천히 바뀝니다.
    // 효과의 길이는 globals.css의 ::view-transition에 있습니다.
    document.startViewTransition(async () => {
      const arrived = new Promise<void>((resolve) => {
        onArrive.current = resolve;
        window.setTimeout(resolve, MAX_WAIT_MS);
      });
      refresh();
      await arrived;
      markSwitched();
      await new Promise((resolve) => window.setTimeout(resolve, PAINT_MS));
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
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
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
