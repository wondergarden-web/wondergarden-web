import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { getMemberDetail } from "@/lib/services/study-analytics-service";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string; memberId: string }> }) {
  const { studyId, memberId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const detail = await getMemberDetail(studyId, memberId);
  if (!detail) return failure(API_ERRORS.NOT_FOUND, "멤버를 찾을 수 없습니다.");
  return success(detail);
}
