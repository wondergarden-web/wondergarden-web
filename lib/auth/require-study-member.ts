import { API_ERRORS } from "@/lib/api-error";
import { failure } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/require-user";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";

// 로그인 사용자가 해당 스터디의 활성 멤버인지 확인합니다.
export async function requireStudyMember(studyId: string) {
  const authResult = await requireUser();
  if (authResult.error) return authResult;

  const member = await studyMemberRepository.findActiveMembership(authResult.user.id, studyId);

  if (!member) {
    return {
      error: failure(API_ERRORS.FORBIDDEN, "스터디 멤버만 접근할 수 있습니다."),
    };
  }

  return { user: authResult.user, member };
}
