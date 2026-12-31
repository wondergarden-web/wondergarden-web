import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyAdmin } from "@/lib/auth/require-study-admin";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";

export async function PATCH(request: Request, { params }: { params: Promise<{ studyId: string; memberId: string }> }) {
  const { studyId, memberId } = await params;
  const result = await requireStudyAdmin(studyId);
  if ("error" in result) return result.error;
  if (memberId === result.member.githubId) return failure(API_ERRORS.CONFLICT, "현재 방장 본인은 변경할 수 없습니다.");
  const body = await request.json() as { action?: "KICK" | "TRANSFER_ADMIN" };
  if (body.action !== "KICK" && body.action !== "TRANSFER_ADMIN") return failure(API_ERRORS.INVALID_INPUT, "action은 KICK 또는 TRANSFER_ADMIN이어야 합니다.");
  const updated = await studyMemberRepository.manage(studyId, result.member.githubId, memberId, body.action);
  if (!updated) return failure(API_ERRORS.NOT_FOUND, "멤버를 찾을 수 없습니다.");
  return success(updated);
}
