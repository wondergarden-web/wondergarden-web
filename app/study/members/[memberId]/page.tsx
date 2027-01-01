import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";
import { StudyShell } from "@/components/study-shell";
import { MemberDetail } from "@/features/study/member-detail";

export default async function MemberDetailPage({ params }: { params: Promise<{ memberId: string }> }) {
  const [{ study, me }, design] = await Promise.all([loadStudy(), getDesign()]);
  const { memberId } = await params;
  return <StudyShell design={design} current="정원" isAdmin={me.role === "ADMIN"} retryCount={0}><MemberDetail studyId={study.id} memberId={memberId} /></StudyShell>;
}
