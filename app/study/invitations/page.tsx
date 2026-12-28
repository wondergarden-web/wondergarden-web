import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";
import { StudyShell } from "@/components/study-shell";
import { InvitationManagement } from "@/features/study/invitation-management";

export default async function InvitationsPage() {
  const [{ study, me }, design] = await Promise.all([loadStudy(), getDesign()]);
  return <StudyShell design={design} current="방 설정" isAdmin={me.role === "ADMIN"} retryCount={0}><InvitationManagement studyId={study.id} /></StudyShell>;
}
