import Link from "next/link";
import type { ReactNode } from "react";
import type { Notification } from "./notifications";

const ICONS: Record<Notification["kind"], ReactNode> = {
  problem: <path d="M6 3.5h9l4 4v13H6zM9.5 12h6M9.5 16h6" />,
  member: <path d="M4.5 12.5l5 5L19.5 7" />,
  retry: <path d="M19 12a7 7 0 1 1-2.2-5.1M19.5 3.5v4.5H15" />,
  goal: <path d="M4.5 6.5h15v13h-15zM4.5 11h15M8.5 4v4M15.5 4v4" />,
};

type NotificationListProps = { todo: Notification[]; news: Notification[] };

export function NotificationList({ todo, news }: NotificationListProps) {
  return (
    <div className="workspace workspace-wide">
      <header className="workspace-side">
        <h1 className="text-title">
          {todo.length > 0 ? (
            <>
              오늘 할 일이 <br className="sm:hidden" />
              <b>{todo.length}개</b> 남았어요
            </>
          ) : (
            <>
              오늘 할 일을 <br className="sm:hidden" />
              <b>모두 마쳤어요</b>
            </>
          )}
        </h1>
        <p className="mt-3 text-muted meadow-text">할 일을 끝내면 알림이 자동으로 사라져요.</p>
      </header>
      <div className="workspace-pair">
        <Group title="오늘 할 일" items={todo} empty="남은 할 일이 없어요." isTodo />
        <Group title="스터디 소식" items={news} empty="멤버가 문제를 풀면 여기에 표시돼요." />
      </div>
    </div>
  );
}

type GroupProps = { title: string; items: Notification[]; empty: string; isTodo?: boolean };

function Group({ title, items, empty, isTodo = false }: GroupProps) {
  return (
    <section>
      <h2 className="mb-3 text-heading">
        {title} <span className="text-caption text-muted">{items.length}</span>
      </h2>
      {items.length === 0 && <p className="rounded-card surface p-6 text-muted">{empty}</p>}
      <ul className="grid gap-3">
        {items.map(({ id, kind, title, detail, href }) => (
          <li key={id}>
            <Link
              href={href}
              className="flex items-center gap-4 rounded-card border-(length:--outline-width) border-outline surface px-5 py-4 transition-colors hover:bg-soft"
            >
              <span
                className={`grid size-12 shrink-0 place-items-center rounded-full ${isTodo ? "bg-highlight" : "bg-soft"}`}
              >
                <Icon path={ICONS[kind]} />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-[1.25rem] leading-snug break-keep">{title}</strong>
                <span className="mt-0.5 block text-small text-muted">{detail}</span>
              </span>
              <Icon path={<path d="m9 5 7 7-7 7" />} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Icon({ path }: { path: ReactNode }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      aria-hidden
    >
      {path}
    </svg>
  );
}
