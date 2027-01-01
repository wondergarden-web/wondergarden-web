import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { replaceRecommendation } from "@/lib/services/study-analytics-service";

export async function POST(_: Request, { params }: { params: Promise<{ studyId: string; problemId: string }> }) {
  const { studyId, problemId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const replacement = await replaceRecommendation(studyId, result.user.id, problemId);
  if (!replacement) return failure(API_ERRORS.NOT_FOUND, "변경할 수 있는 추천 문제가 없습니다.");
  return success(replacement);
}
