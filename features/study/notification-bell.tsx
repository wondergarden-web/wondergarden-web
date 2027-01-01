import Link from "next/link";

/** 디자인 메뉴 버튼 옆에 놓이는 알림 버튼. 숫자는 오늘 남은 할 일 수입니다. */
export function NotificationBell({ count }: { count: number }) {
  return (
    <Link
      href="/study/notifications"
      aria-label={count > 0 ? `알림, 오늘 할 일 ${count}개 남음` : "알림"}
      className="design-menu-button bell-button"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 21h4"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 slide-button-badge">{count}</span>
      )}
    </Link>
  );
}
