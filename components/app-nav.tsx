"use client";

import { useEffect, useOptimistic, useState, useTransition, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { SlideButton } from "@/components/ui/slide-button";

type NavItem = { id: string; label: string; href: Route | null; adminOnly?: boolean };

// href가 null인 메뉴는 아직 화면이 없습니다. 화면을 만들면 경로를 넣어 주세요.
const ITEMS: NavItem[] = [
  { id: "garden", label: "정원", href: "/study" },
  { id: "today", label: "문제 인증", href: "/study/problems/today" },
  { id: "problem-new", label: "문제 등록", href: "/study/problems/new" },
  { id: "retry", label: "다시 풀기", href: "/study/recommendations" },
  { id: "notifications", label: "알림", href: "/study/notifications" },
  { id: "rules", label: "규칙", href: "/study/rules" },
  { id: "settings", label: "방 설정", href: "/study/settings", adminOnly: true },
  { id: "invitations", label: "초대 관리", href: "/study/invitations", adminOnly: true },
];

export type AppNavProps = { current: string; isAdmin: boolean; retryCount: number };

export function AppNav({ current, isAdmin, retryCount }: AppNavProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const items = ITEMS.filter((item) => isAdmin || !item.adminOnly).map((item) => ({
    ...item,
    badge: item.id === "retry" && retryCount > 0 ? retryCount : undefined,
  }));
  const [index, setIndex] = useOptimistic(items.findIndex(({ label }) => label === current));
  const [notificationCount, setNotificationCount] = useState(0);
  useEffect(() => { fetch("/api/me/membership").then((response) => response.json()).then((result) => { if (!result.success) return; return fetch(`/api/studies/${result.data.studyId}/notifications/unread-count`); }).then((response) => response?.json()).then((result) => { if (result?.success) setNotificationCount(result.data.count); }).catch(() => undefined); }, []);
  const navItems = items.map((item) => item.id === "notifications" ? { ...item, badge: notificationCount > 0 ? notificationCount : undefined } : item);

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
    <nav aria-label="주요 메뉴" className="app-nav">
      <SlideButton
        name="nav"
        items={navItems}
        index={index}
        last={navItems.findLastIndex(({ href }) => href !== null)}
        onPick={go}
        renderItem={({ label }, i, content) => {
          const { href } = navItems[i];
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
