import { auth } from "@/auth";
import { readJson, writeJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import type { Member, Study } from "@/types/study";
import { API_ERRORS } from "@/lib/api-error";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const members = await readJson<Member[]>("members.json", []);
  if (members.some((member) => member.githubId === session.user.id && member.status === "ACTIVE")) return failure(API_ERRORS.ALREADY_REGISTERED, "이미 스터디에 가입되어 있습니다.");
  const body = await request.json() as { name?: string; dailyProblemCount?: number; weeklyProblemCount?: number };
  if (!body.name || !body.dailyProblemCount) return failure(API_ERRORS.INVALID_INPUT, "팀 이름과 하루 공통 문제 수는 필수입니다.");
  const study: Study = { id: crypto.randomUUID(), name: body.name, dailyProblemCount: body.dailyProblemCount, weeklyProblemCount: body.weeklyProblemCount ?? 0, status: "ACTIVE" };
  await writeJson(`studies/${study.id}.json`, study, `feat: create study ${study.name}`);
  const admin: Member = { githubId: session.user.id, githubLogin: session.user.githubLogin, studyId: study.id, displayName: session.user.name ?? session.user.githubLogin, role: "ADMIN", status: "ACTIVE", joinedAt: new Date().toISOString() };
  await writeJson("members.json", [...members, admin], `feat: add study admin ${admin.githubLogin}`);
  return success(study, { status: 201 });
}
