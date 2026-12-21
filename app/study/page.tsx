import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { readJson } from "@/lib/github/data-repository";
import type { Member, Study } from "@/types/study";

// 가입된 팀의 기본 정보를 보여주는 대시보드입니다.
export default async function StudyPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const members = await readJson<Member[]>("members.json", []);
  const member = members.find((item) => item.githubId === session.user.id && item.status === "ACTIVE");
  if (!member) redirect("/auth/check");
  const study = await readJson<Study | null>(`studies/${member.studyId}.json`, null);
  if (!study) redirect("/auth/check");
  return <main className="min-h-screen px-6 py-10"><section className="mx-auto max-w-5xl"><p className="text-sm font-semibold text-emerald-700">MY STUDY</p><h1 className="mt-3 text-4xl font-bold">{study.name}</h1><p className="mt-3 text-slate-600">오늘의 공통 문제 {study.dailyProblemCount}개를 풀어보세요.</p><div className="mt-10 grid gap-4 sm:grid-cols-3"><article className="rounded-3xl bg-white p-6"><p className="text-sm text-slate-500">내 역할</p><p className="mt-2 text-xl font-bold">{member.role}</p></article><article className="rounded-3xl bg-white p-6"><p className="text-sm text-slate-500">내 색상</p><p className="mt-2 font-bold" style={{ color: member.color }}>{member.color ?? "미배정"}</p></article><article className="rounded-3xl bg-white p-6"><p className="text-sm text-slate-500">데이터 Repository</p><p className="mt-2 truncate font-bold">{study.repository?.name ?? "연결되지 않음"}</p></article></div></section></main>;
}
