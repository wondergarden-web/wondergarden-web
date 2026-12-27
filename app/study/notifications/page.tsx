import type { Metadata } from "next";
import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";
import { buildMyProgress } from "@/features/study/my-progress";
import { NotificationList } from "@/features/study/notification-list";
import { buildNotifications } from "@/features/study/notifications";

export const metadata: Metadata = { title: "알림 | WonderGarden" };

// 오늘 남은 할 일과 지난 결과를 모아 보여주는 화면입니다.
export default async function NotificationsPage() {
  const [{ me, myRecords, ...data }, design] = await Promise.all([loadStudy(), getDesign()]);
  const progress = buildMyProgress({ ...data, records: myRecords });
  return (
    <StudyShell
      design={design}
      current="정원"
      isSubpage
      isAdmin={me.role === "ADMIN"}
      retryCount={progress.retryCount}
    >
      <NotificationList {...buildNotifications({ ...data, design, progress, myId: me.githubId })} />
    </StudyShell>
  );
}
