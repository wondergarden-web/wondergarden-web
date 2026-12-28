import { auth } from "@/auth";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { invitationRepository } from "@/lib/repositories/invitation-repository";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const { studyId } = await params;
  const admin = await studyMemberRepository.findActiveMembership(session.user.id, studyId);
  if (!admin || admin.role !== "ADMIN") return failure(API_ERRORS.FORBIDDEN, "관리자만 초대 목록을 볼 수 있습니다.");
  return success(await invitationRepository.findByStudyId(studyId));
}

export async function POST(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const { studyId } = await params;
  const admin = await studyMemberRepository.findActiveMembership(session.user.id, studyId);
  if (!admin || admin.role !== "ADMIN") return failure(API_ERRORS.FORBIDDEN, "관리자만 초대할 수 있습니다.");
  const invitation = await invitationRepository.create({ code: `WG-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, studyId, createdBy: session.user.id, expiresAt: new Date(Date.now() + 7 * 86400000) });
  return success(invitation, { status: 201 });
}
