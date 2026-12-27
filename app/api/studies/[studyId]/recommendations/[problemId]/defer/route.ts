import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { deferRecommendationUntil } from "@/lib/services/study-analytics-service";

export async function POST(request: Request, { params }: { params: Promise<{ studyId: string; problemId: string }> }) {
  const { studyId, problemId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const body = await request.json().catch(() => ({})) as { deferredUntil?: string };
  const deferredUntil = body.deferredUntil ?? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date(Date.now() + 86400000));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deferredUntil)) return failure(API_ERRORS.INVALID_INPUT, "미룰 날짜 형식이 올바르지 않습니다.");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
  if (deferredUntil <= today) return failure(API_ERRORS.INVALID_INPUT, "오늘 이후 날짜를 선택해 주세요.");
  const deferred = await deferRecommendationUntil(studyId, result.user.id, problemId, deferredUntil);
  if (!deferred) return failure(API_ERRORS.NOT_FOUND, "추천 문제를 찾을 수 없습니다.");
  return success({ problemId, deferredUntil: deferred.deferredUntil });
}
