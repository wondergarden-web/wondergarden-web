import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";

export async function POST(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const member = result.member;
  if (!member) return failure(API_ERRORS.NOT_FOUND);
  if (member.role === "ADMIN") return failure(API_ERRORS.CONFLICT, "방장을 위임한 뒤에 탈퇴할 수 있습니다.");
  await studyMemberRepository.markLeft(member.githubId, studyId);
  return success({ left: true });
}
