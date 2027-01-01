import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth/require-user";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { studyRepository } from "@/lib/repositories/study-repository";

export async function POST(request: Request) {
  const result = await requireUser();
  if ("error" in result) return result.error;
  const body = await request.json() as { name?: string; dailyProblemCount?: number; weeklyProblemCount?: number; rules?: string; startDate?: string; finalGoalDate?: string; milestones?: unknown; maxMembers?: number; retryIntervalDays?: number };
  if (!body.name || !body.dailyProblemCount) return failure(API_ERRORS.INVALID_INPUT, "팀 이름과 하루 공통 문제 수는 필수입니다.");
  if (body.name.length > 50) return failure(API_ERRORS.INVALID_INPUT, "스터디 이름은 50자까지 입력할 수 있습니다.");
  const displayName = (await cookies()).get("wg-display-name")?.value ?? result.user.name ?? result.user.githubLogin;
  const study = await studyRepository.createWithAdmin({ studyId: crypto.randomUUID(), name: body.name, dailyProblemCount: body.dailyProblemCount, weeklyProblemCount: body.weeklyProblemCount ?? 0, rules: body.rules, startDate: body.startDate, finalGoalDate: body.finalGoalDate, milestones: body.milestones, maxMembers: body.maxMembers, retryIntervalDays: body.retryIntervalDays ?? 3, user: { ...result.user, githubId: result.user.id }, displayName });
  return success(study, { status: 201 });
}
