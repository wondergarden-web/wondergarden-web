import { API_ERRORS } from "@/lib/api-error";
import { failure } from "@/lib/api-response";
import { requireStudyMember } from "@/lib/auth/require-study-member";

// 로그인 사용자가 해당 스터디의 관리자인지 확인합니다.
export async function requireStudyAdmin(studyId: string) {
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result;

  if (result.member.role !== "ADMIN") {
    return {
      error: failure(API_ERRORS.FORBIDDEN, "스터디 관리자만 사용할 수 있습니다."),
    };
  }

  return result;
}
