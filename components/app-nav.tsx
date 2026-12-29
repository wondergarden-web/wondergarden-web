"use client";

import { useOptimistic, useTransition, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { SlideButton } from "@/components/ui/slide-button";

type NavItem = {
  id: string;
  label: string;
  href: Route | null;
  weight?: number;
};

// weight는 글자 길이에 맞춘 칸 너비입니다. 칸 너비가 같으면 짧은 "정원" 옆이 더 벌어져 보입니다.
// 규칙과 방 설정은 정원 화면의 버튼(features/study/room-buttons.tsx)으로 들어갑니다.
// href가 null인 메뉴는 아직 화면이 없습니다. 화면을 만들면 경로를 넣어 주세요.
const ITEMS: NavItem[] = [
  { id: "garden", label: "정원", href: "/study", weight: 0.7 },
  { id: "today", label: "문제 인증", href: "/study/problems/today" },
  { id: "retry", label: "다시 풀기", href: "/study/recommendations", weight: 1.25 },
];

export type AppNavProps = {
  current: string;
  /** 순위나 알림처럼 메뉴에 없는 화면. current를 눌러 돌아갈 수 있습니다. */
  isSubpage?: boolean;
  retryCount: number;
};

export function AppNav({ current, isSubpage = false, retryCount }: AppNavProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const items = ITEMS.map((item) => ({
    ...item,
    badge: item.id === "retry" && retryCount > 0 ? retryCount : undefined,
  }));
  // 눌렀을 때는 화면이 먼저 바뀌고, 새 화면에서 색칸이 미끄러집니다(slide-button.tsx).
  // 손으로 밀었을 때만 놓은 자리에 색칸을 붙잡아 둡니다.
  const [index, holdAt] = useOptimistic(items.findIndex(({ label }) => label === current));

  function go(next: number, isDragged = false) {
    const { href } = items[next];
    if (!href) return;
    startTransition(() => {
      if (isDragged) holdAt(next);
      router.push(href);
    });
  }

  function handleClick(event: MouseEvent, next: number) {
    // 새 탭으로 열기 같은 동작은 브라우저에 맡깁니다.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (next !== index || isSubpage) go(next);
  }

  return (
    <nav aria-label="주요 메뉴" className="app-nav">
      <SlideButton
        name="nav"
        items={items}
        index={index}
        last={items.findLastIndex(({ href }) => href !== null)}
        onPick={(next) => go(next, true)}
        renderItem={({ label }, i, content) => {
          const { href } = items[i];
          return href ? (
            <Link
              href={href}
              // 누르자마자 바뀌도록 화면 전체를 미리 받아 둡니다.
              prefetch
              draggable={false}
              aria-current={label === current && !isSubpage ? "page" : undefined}
              onClick={(event) => handleClick(event, i)}
              className="slide-button-item"
            >
              {content}
            </Link>
          ) : (
            <span aria-disabled title="준비 중이에요" className="slide-button-item">
              {content}
              <span className="sr-only">(준비 중)</span>
            </span>
          );
        }}
      />
    </nav>
  );
}
