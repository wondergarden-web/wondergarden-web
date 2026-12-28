import type { Metadata } from "next";
import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { loadProgress } from "@/features/study/load-study";
import { NotificationList } from "@/features/study/notification-list";
import { buildNotifications } from "@/features/study/notifications";

export const metadata: Metadata = { title: "알림 | WonderGarden" };

// 오늘 남은 할 일과 지난 결과를 모아 보여주는 화면입니다.
export default async function NotificationsPage() {
  const [data, design] = await Promise.all([loadProgress(), getDesign()]);
  return (
    <StudyShell design={design}>
      <NotificationList {...buildNotifications({ ...data, myId: data.me.githubId })} />
    </StudyShell>
  );
}
