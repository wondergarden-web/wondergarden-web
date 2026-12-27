import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyAdmin } from "@/lib/auth/require-study-admin";
import type { Study } from "@/types/study";
import { studyRepository } from "@/lib/repositories/study-repository";

export async function PATCH(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyAdmin(studyId);
  if ("error" in result) return result.error;
  const study = await studyRepository.findById(studyId);
  if (!study) return failure(API_ERRORS.NOT_FOUND);
  const body = await request.json() as Partial<Pick<Study, "name" | "rules" | "dailyProblemCount" | "startDate" | "finalGoalDate" | "milestones" | "maxMembers" | "retryIntervalDays">>;
  if (body.name !== undefined && !body.name.trim()) return failure(API_ERRORS.INVALID_INPUT, "스터디 이름은 비워둘 수 없습니다.");
  if (body.dailyProblemCount !== undefined && (!Number.isInteger(body.dailyProblemCount) || body.dailyProblemCount < 1)) return failure(API_ERRORS.INVALID_INPUT, "공통 문제 수는 1개 이상이어야 합니다.");
  const updated = await studyRepository.updateSettings(studyId, { ...body, name: body.name?.trim() ?? study.name });
  return success(updated);
}
