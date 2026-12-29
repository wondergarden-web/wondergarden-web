import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyAdmin } from "@/lib/auth/require-study-admin";
import { kstToday } from "@/lib/date";
import type { Study } from "@/types/study";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";
import { studyRepository } from "@/lib/repositories/study-repository";

export async function PATCH(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyAdmin(studyId);
  if ("error" in result) return result.error;
  const study = await studyRepository.findById(studyId);
  if (!study) return failure(API_ERRORS.NOT_FOUND);
  const body = await request.json() as Partial<Pick<Study, "name" | "rules" | "dailyProblemCount" | "startDate" | "finalGoalDate" | "milestones" | "maxMembers" | "retryIntervalDays">>;
  if (body.name !== undefined && !body.name.trim()) return failure(API_ERRORS.INVALID_INPUT, "스터디 이름은 비워둘 수 없습니다.");
  if (body.name && body.name.trim().length > 50) return failure(API_ERRORS.INVALID_INPUT, "스터디 이름은 50자까지 입력할 수 있습니다.");
  if (body.dailyProblemCount !== undefined && (!Number.isInteger(body.dailyProblemCount) || body.dailyProblemCount < 1)) return failure(API_ERRORS.INVALID_INPUT, "공통 문제 수는 1개 이상이어야 합니다.");
  if (Array.isArray(body.milestones) && Array.isArray(study.milestones)) {
    // 이미 끝난 주기는 날짜와 개수가 그대로여야 합니다.
    const past = (milestones: unknown) => {
      const items = Array.isArray(milestones) ? (milestones as NonNullable<Study["milestones"]>) : [];
      return JSON.stringify(items.filter(({ endDate }) => endDate < kstToday()).map(({ endDate, problemCount, commonProblemCount }) => [endDate, problemCount, commonProblemCount]));
    };
    if (past(body.milestones) !== past(study.milestones)) return failure(API_ERRORS.INVALID_INPUT, "이미 지난 소목표 구간은 수정할 수 없습니다.");
  }
  if (body.maxMembers !== undefined) {
    const members = await studyMemberRepository.findActiveByStudyId(studyId);
    if (body.maxMembers < members.length) return failure(API_ERRORS.INVALID_INPUT, `지금 멤버가 ${members.length}명이므로 그보다 적게 설정할 수 없습니다.`);
  }
  // 시작날짜는 정한 적이 없을 때만 저장합니다.
  const updated = await studyRepository.updateSettings(studyId, { name: body.name?.trim(), rules: body.rules, dailyProblemCount: body.dailyProblemCount, startDate: study.startDate ? undefined : body.startDate, finalGoalDate: body.finalGoalDate, milestones: body.milestones, maxMembers: body.maxMembers, retryIntervalDays: body.retryIntervalDays });
  return success(updated);
}
