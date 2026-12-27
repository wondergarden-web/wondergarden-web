import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyAdmin } from "@/lib/auth/require-study-admin";
import { invitationRepository } from "@/lib/repositories/invitation-repository";

export async function POST(_: Request, { params }: { params: Promise<{ studyId: string; inviteCode: string }> }) {
  const { studyId, inviteCode } = await params;
  const result = await requireStudyAdmin(studyId);
  if ("error" in result) return result.error;
  const invitation = await invitationRepository.reissue(inviteCode, studyId, result.user.id);
  if (!invitation) return failure(API_ERRORS.INVITATION_NOT_FOUND);
  return success(invitation, { status: 201 });
}
