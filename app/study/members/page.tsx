import Link from "next/link";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";
import { StudyShell } from "@/components/study-shell";
import { MemberManagement } from "@/features/study/member-management";

export default async function MembersPage() {
  const [{ study, members, me }, design] = await Promise.all([loadStudy(), getDesign()]);
  return <StudyShell design={design} current="정원" isAdmin={me.role === "ADMIN"} retryCount={0}><section className="mx-auto grid w-full max-w-3xl gap-6 p-6"><Link href="/study" className="text-caption underline">정원으로 돌아가기</Link><h1 className="text-title">스터디 멤버</h1><MemberManagement studyId={study.id} members={members} isAdmin={me.role === "ADMIN"} /></section></StudyShell>;
}
