import Link from "next/link";
import type { Route } from "next";

type NavItem = { label: string; href: Route | null; adminOnly?: boolean };

// href가 null인 메뉴는 아직 화면이 없습니다. 화면을 만들면 경로를 넣어 주세요.
const ITEMS: NavItem[] = [
  { label: "정원", href: "/study" },
  { label: "문제 인증", href: "/study/problems/today" },
  { label: "다시 풀기", href: "/study/recommendations" },
  { label: "방 설정", href: null, adminOnly: true },
];

export type AppNavProps = { current: string; isAdmin: boolean; retryCount: number };

export function AppNav({ current, isAdmin, retryCount }: AppNavProps) {
  return (
    <nav aria-label="주요 메뉴" className="app-nav">
      <ul>
        {ITEMS.filter((item) => isAdmin || !item.adminOnly).map(({ label, href }) => (
          <li key={label}>
            {href ? (
              <Link href={href} aria-current={label === current ? "page" : undefined}>
                {label}
                {label === "다시 풀기" && retryCount > 0 && (
                  <span className="rounded-tag bg-highlight px-2 text-small text-(--ink)">
                    {retryCount}
                  </span>
                )}
              </Link>
            ) : (
              <span aria-disabled title="준비 중이에요">
                {label}
                <span className="sr-only">(준비 중)</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
