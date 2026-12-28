import { redirect } from "next/navigation";
import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";
import { LeaveStudyButton } from "@/features/study/leave-study-button";
export default async function RulesPage() { const [{ me, study }, design] = await Promise.all([loadStudy(), getDesign()]); if (!study.rules) redirect("/study"); return <StudyShell design={design} current="정원" isAdmin={me.role === "ADMIN"} retryCount={0}><section className="mx-auto w-full max-w-2xl p-6"><p className="text-caption text-muted">STUDY RULES</p><h1 className="mt-2 text-title">스터디 규칙</h1><p className="mt-6 whitespace-pre-wrap rounded-card surface p-6">{study.rules}</p>{me.role !== "ADMIN" && <LeaveStudyButton studyId={study.id} />}</section></StudyShell>; }
