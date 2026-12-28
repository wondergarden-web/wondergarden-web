import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";
import { ProblemRegistration } from "@/features/study/problem-registration";
export default async function NewProblemPage() { const [{ me, study }, design] = await Promise.all([loadStudy(), getDesign()]); return <StudyShell design={design} current="문제 인증" isAdmin={me.role === "ADMIN"} retryCount={0}><ProblemRegistration studyId={study.id} isAdmin={me.role === "ADMIN"} /></StudyShell>; }
