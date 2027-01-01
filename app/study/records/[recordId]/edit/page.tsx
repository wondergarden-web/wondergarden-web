import { StudyShell } from "@/components/study-shell";
import { RecordEditForm } from "@/features/study/record-edit-form";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";

export default async function RecordEditPage({ params }: { params: Promise<{ recordId: string }> }) {
  const [{ study, me }, design] = await Promise.all([loadStudy(), getDesign()]);
  const { recordId } = await params;
  return <StudyShell design={design} current="문제 인증" isAdmin={me.role === "ADMIN"} retryCount={0}><RecordEditForm studyId={study.id} recordId={recordId} /></StudyShell>;
}
