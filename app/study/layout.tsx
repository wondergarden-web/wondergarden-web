import type { ReactNode } from "react";
import { AppNav } from "@/components/app-nav";
import { loadProgress } from "@/features/study/load-study";
import { NotificationBell } from "@/features/study/notification-bell";
import { buildNotifications } from "@/features/study/notifications";

// 메뉴와 알림 버튼은 스터디 안의 모든 화면에서 같은 자리에 있습니다. 화면을 옮겨도 다시 그리지 않습니다.
export default async function StudyLayout({ children }: { children: ReactNode }) {
  const data = await loadProgress();
  const { retries, retryCount } = data.progress;
  const { todo } = buildNotifications({ ...data, myId: data.me.githubId });
  return (
    <>
      <AppNav retryCount={retryCount} hasRetry={retries.length > 0} />
      <NotificationBell count={todo.length} />
      {children}
    </>
  );
}
