"use client";

import { useOptimistic, useTransition, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { SlideButton } from "@/components/ui/slide-button";

type NavItem = { id: string; label: string; href: Route | null; adminOnly?: boolean };

const ITEMS: NavItem[] = [
  { id: "garden", label: "정원", href: "/study" },
  { id: "today", label: "문제 인증", href: "/study/problems/today" },
  { id: "retry", label: "다시 풀기", href: "/study/recommendations" },
  { id: "settings", label: "방 설정", href: "/study/settings", adminOnly: true },
  { id: "invitations", label: "초대", href: "/study/invitations", adminOnly: true },
];

export type AppNavProps = { current: string; isAdmin: boolean; retryCount: number };

export function AppNav({ current, isAdmin, retryCount }: AppNavProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const items = ITEMS.filter((item) => isAdmin || !item.adminOnly).map((item) => ({
    ...item,
    badge: item.id === "retry" && retryCount > 0 ? retryCount : undefined,
  }));
  const [index, setIndex] = useOptimistic(items.findIndex(({ label }) => label === current));

  function go(next: number) {
    const { href } = items[next];
    if (!href) return;
    startTransition(() => {
      setIndex(next);
      router.push(href);
    });
  }

  function handleClick(event: MouseEvent, next: number) {
    // 새 탭으로 열기 같은 동작은 브라우저에 맡깁니다.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (next !== index) go(next);
  }

  return (
    <nav aria-label="주요 메뉴" aria-busy={isPending} className="app-nav">
      {isPending && (
        <span className="sr-only" role="status">
          화면을 불러오는 중이에요.
        </span>
      )}
      <SlideButton
        name="nav"
        items={items}
        index={index}
        last={items.findLastIndex(({ href }) => href !== null)}
        onPick={go}
        renderItem={({ label }, i, content) => {
          const { href } = items[i];
          return href ? (
            <Link
              href={href}
              draggable={false}
              aria-current={label === current ? "page" : undefined}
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
