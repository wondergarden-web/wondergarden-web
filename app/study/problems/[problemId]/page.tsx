import { StudyShell } from "@/components/study-shell";
import { ProblemDetail } from "@/features/study/problem-detail";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";

export default async function ProblemDetailPage({ params }: { params: Promise<{ problemId: string }> }) {
  const [{ study, me }, design] = await Promise.all([loadStudy(), getDesign()]);
  const { problemId } = await params;
  return <StudyShell design={design} current="문제 인증" isAdmin={me.role === "ADMIN"} retryCount={0}><ProblemDetail studyId={study.id} problemId={problemId} /></StudyShell>;
}
