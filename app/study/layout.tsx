import type { ReactNode } from "react";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";
import { buildMyProgress } from "@/features/study/my-progress";
import { NotificationBell } from "@/features/study/notification-bell";
import { buildNotifications } from "@/features/study/notifications";

// 스터디 안의 모든 화면에 알림 버튼을 둡니다.
export default async function StudyLayout({ children }: { children: ReactNode }) {
  const [{ me, myRecords, ...data }, design] = await Promise.all([loadStudy(), getDesign()]);
  const progress = buildMyProgress({ ...data, records: myRecords });
  const { todo } = buildNotifications({ ...data, design, progress, myId: me.githubId });
  return (
    <>
      <NotificationBell count={todo.length} />
      {children}
    </>
  );
}
