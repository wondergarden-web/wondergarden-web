import { success } from "@/lib/api-response";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { getRecommendations } from "@/lib/services/study-analytics-service";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  // 프론트의 재풀이 추천 기준과 동일하게 MASTERED를 제외한 취약 학습 단계를 반환합니다.
  return success(await getRecommendations(studyId, result.user.id));
}
