import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { getProblemDetail } from "@/lib/services/study-detail-service";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ studyId: string; problemId: string }> },
) {
  const { studyId, problemId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;

  const detail = await getProblemDetail(studyId, problemId);
  if (!detail) return failure(API_ERRORS.NOT_FOUND, "문제가 없습니다.");
  return success(detail);
}
