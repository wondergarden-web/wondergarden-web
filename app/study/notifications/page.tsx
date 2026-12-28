import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";
import { Notifications } from "@/features/study/notifications";

export default async function NotificationsPage() {
  const [{ me, study }, design] = await Promise.all([loadStudy(), getDesign()]);
  return <StudyShell design={design} current="알림" isAdmin={me.role === "ADMIN"} retryCount={0}><Notifications studyId={study.id} /></StudyShell>;
}
