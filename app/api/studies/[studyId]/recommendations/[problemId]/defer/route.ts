import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { addDays } from "@/features/study/date";
import { isDateString, kstToday } from "@/lib/date";
import { recommendationRepository } from "@/lib/repositories/recommendation-repository";
import { deferRecommendationUntil } from "@/lib/services/study-analytics-service";

export async function POST(request: Request, { params }: { params: Promise<{ studyId: string; problemId: string }> }) {
  const { studyId, problemId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const body = await request.json().catch(() => ({})) as { deferredUntil?: string | null };
  // null이면 옮긴 날짜를 지우고 원래 날로 되돌립니다.
  if (body.deferredUntil === null) {
    await recommendationRepository.clear(studyId, result.user.id, problemId);
    return success({ problemId, deferredUntil: null });
  }
  const deferredUntil = body.deferredUntil ?? addDays(kstToday(), 1);
  if (!isDateString(deferredUntil)) return failure(API_ERRORS.INVALID_INPUT, "미룰 날짜 형식이 올바르지 않습니다.");
  // 다른 날의 문제를 오늘로 당겨 올 수도 있습니다.
  if (deferredUntil < kstToday()) return failure(API_ERRORS.INVALID_INPUT, "지난 날짜로는 변경할 수 없습니다.");
  const deferred = await deferRecommendationUntil(studyId, result.user.id, problemId, deferredUntil);
  if (!deferred) return failure(API_ERRORS.NOT_FOUND, "추천 문제를 찾을 수 없습니다.");
  return success({ problemId, deferredUntil: deferred.deferredUntil });
}
