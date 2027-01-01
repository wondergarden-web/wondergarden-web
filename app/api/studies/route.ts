import { auth } from "@/auth";
import { failure, success } from "@/lib/api-response";
import type { Member, Study } from "@/types/study";
import { API_ERRORS } from "@/lib/api-error";
import { cookies } from "next/headers";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";
import { studyRepository } from "@/lib/repositories/study-repository";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  if (await studyMemberRepository.findActiveByGithubId(session.user.id)) return failure(API_ERRORS.ALREADY_REGISTERED, "이미 스터디에 가입되어 있습니다.");
  const body = await request.json() as Pick<Study, "name" | "dailyProblemCount" | "weeklyProblemCount" | "rules" | "startDate" | "finalGoalDate" | "milestones" | "maxMembers" | "retryIntervalDays">;
  const name = body.name?.trim();
  if (!name || !Number.isInteger(body.dailyProblemCount) || body.dailyProblemCount < 1) return failure(API_ERRORS.INVALID_INPUT, "스터디 이름과 공통 문제 수는 필수입니다.");
  if (body.weeklyProblemCount !== undefined && (!Number.isInteger(body.weeklyProblemCount) || body.weeklyProblemCount < 0)) return failure(API_ERRORS.INVALID_INPUT, "주간 문제 수가 올바르지 않습니다.");
  if (body.maxMembers !== undefined && (!Number.isInteger(body.maxMembers) || body.maxMembers < 1)) return failure(API_ERRORS.INVALID_INPUT, "최대 인원이 올바르지 않습니다.");
  if (body.retryIntervalDays !== undefined && (!Number.isInteger(body.retryIntervalDays) || body.retryIntervalDays < 1)) return failure(API_ERRORS.INVALID_INPUT, "다시 풀기 간격이 올바르지 않습니다.");
  const displayName = (await cookies()).get("wg-display-name")?.value ?? session.user.name ?? session.user.githubLogin;
  const study = await studyRepository.createWithAdmin({ study: { id: crypto.randomUUID(), name, dailyProblemCount: body.dailyProblemCount, weeklyProblemCount: body.weeklyProblemCount ?? 0, rules: body.rules?.trim(), startDate: body.startDate, finalGoalDate: body.finalGoalDate, milestones: body.milestones, maxMembers: body.maxMembers, retryIntervalDays: body.retryIntervalDays ?? 3 }, admin: { githubId: session.user.id, githubLogin: session.user.githubLogin, displayName } });
  return success(study, { status: 201 });
}
