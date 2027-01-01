import { auth } from "@/auth";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { TERRITORY_COLORS } from "@/lib/territory/territory-colors";
import { cookies } from "next/headers";
import { invitationRepository } from "@/lib/repositories/invitation-repository";
import { studyRepository } from "@/lib/repositories/study-repository";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";

// 초대 코드 조회
export async function GET(_: Request, { params }: { params: Promise<{ inviteCode: string }> }) {
  const { inviteCode } = await params;
  const invitation = await invitationRepository.findPendingByCode(inviteCode);
  if (!invitation || new Date(invitation.expiresAt) < new Date()) return failure(API_ERRORS.INVITATION_NOT_FOUND);
  return success({ studyId: invitation.studyId, expiresAt: invitation.expiresAt });
}

// 초대하기
export async function POST(_: Request, { params }: { params: Promise<{ inviteCode: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const code = (await params).inviteCode;
  const invitation = await invitationRepository.findPendingByCode(code);
  if (!invitation || new Date(invitation.expiresAt) < new Date()) return failure(API_ERRORS.INVITATION_NOT_FOUND);
  const existingMember = await studyMemberRepository.findActiveByGithubId(session.user.id);
  if (existingMember) return failure(API_ERRORS.ALREADY_REGISTERED, "이미 가입된 멤버입니다.");
  const members = await studyMemberRepository.findActiveByStudyId(invitation.studyId);
  const study = await studyRepository.findById(invitation.studyId);
  if (study?.maxMembers && members.length >= study.maxMembers) return failure(API_ERRORS.CONFLICT, "모집 인원이 모두 차서 참여할 수 없습니다.");
  const usedColors = new Set(members.map((member) => member.color));
  const color = TERRITORY_COLORS.find((candidate) => !usedColors.has(candidate));
  if (!color) return failure(API_ERRORS.NO_AVAILABLE_COLOR);
  const displayName = (await cookies()).get("wg-display-name")?.value ?? session.user.name ?? session.user.githubLogin;
  const member = await invitationRepository.accept({ code, githubId: session.user.id, githubLogin: session.user.githubLogin, displayName, color });
  if (!member) return failure(API_ERRORS.INVITATION_NOT_FOUND);
  return success(member, { status: 201 });
}
