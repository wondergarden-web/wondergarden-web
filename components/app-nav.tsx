"use client";

import { useOptimistic, useTransition, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SlideButton } from "@/components/ui/slide-button";

// weight는 글자 길이에 맞춘 칸 너비입니다. 칸 너비가 같으면 짧은 "정원" 옆이 더 벌어져 보입니다.
const GARDEN = { id: "garden", label: "정원", href: "/study", weight: 0.7 } as const;
const TODAY = {
  id: "today",
  label: "문제 인증",
  href: "/study/problems/today",
  weight: 1,
} as const;
const RETRY = {
  id: "retry",
  label: "다시 풀기",
  href: "/study/recommendations",
  weight: 1.25,
} as const;

/** 알림, 방 설정, 규칙처럼 메뉴에 없는 화면은 정원에 딸린 화면으로 봅니다. */
function menuOf(pathname: string) {
  if (/^\/study\/(problems|records)/.test(pathname)) return TODAY.id;
  return pathname === RETRY.href ? RETRY.id : GARDEN.id;
}

type AppNavProps = {
  /** 오늘까지 다시 풀 문제 수 */
  retryCount: number;
  /** 다시 풀 문제가 하나도 없으면 메뉴를 숨깁니다. */
  hasRetry: boolean;
};

export function AppNav({ retryCount, hasRetry }: AppNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  // 누르자마자 고른 칸을 옮기고, 화면은 준비되는 대로 바꿉니다.
  const [current, setCurrent] = useOptimistic(menuOf(pathname));
  const items = [
    GARDEN,
    TODAY,
    ...(hasRetry || current === RETRY.id ? [{ ...RETRY, badge: retryCount || undefined }] : []),
  ];

  function go(index: number) {
    const { id, href } = items[index];
    startTransition(() => {
      setCurrent(id);
      router.push(href);
    });
  }

  function handleClick(event: MouseEvent, index: number) {
    // 새 탭으로 열기 같은 동작은 브라우저에 맡깁니다.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (items[index].href !== pathname) go(index);
  }

  return (
    <nav aria-label="주요 메뉴" className="app-nav">
      <SlideButton
        items={items}
        index={items.findIndex(({ id }) => id === current)}
        onPick={go}
        renderItem={(_, i, content) => (
          <Link
            href={items[i].href}
            prefetch
            draggable={false}
            aria-current={items[i].href === pathname ? "page" : undefined}
            onClick={(event) => handleClick(event, i)}
            className="slide-button-item"
          >
            {content}
          </Link>
        )}
      />
    </nav>
  );
}
