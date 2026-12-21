import { auth } from "@/auth";
import { readJson, writeJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import type { Invitation, Member } from "@/types/study";
import { API_ERRORS } from "@/lib/api-error";
import { TERRITORY_COLORS } from "@/lib/territory/territory-colors";

// 초대 코드 조회
export async function GET(_: Request, { params }: { params: Promise<{ inviteCode: string }> }) {
  const { inviteCode } = await params;
  const invitations = await readJson<Invitation[]>("invitations.json", []);
  const invitation = invitations.find((item) => item.code === inviteCode && item.status === "PENDING");
  if (!invitation || new Date(invitation.expiresAt) < new Date()) return failure(API_ERRORS.INVITATION_NOT_FOUND);
  return success({ studyId: invitation.studyId, expiresAt: invitation.expiresAt });
}

// 초대하기
export async function POST(_: Request, { params }: { params: Promise<{ inviteCode: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const code = (await params).inviteCode;
  const invitations = await readJson<Invitation[]>("invitations.json", []);
  const invitation = invitations.find((item) => item.code === code && item.status === "PENDING");
  if (!invitation || new Date(invitation.expiresAt) < new Date()) return failure(API_ERRORS.INVITATION_NOT_FOUND);
  const members = await readJson<Member[]>("members.json", []);
  if (members.some((member) => member.githubId === session.user.id && member.status === "ACTIVE")) return failure(API_ERRORS.ALREADY_REGISTERED, "이미 가입된 멤버입니다.");
  const usedColors = new Set(members.filter((member) => member.studyId === invitation.studyId && member.status === "ACTIVE").map((member) => member.color));
  const color = TERRITORY_COLORS.find((candidate) => !usedColors.has(candidate));
  if (!color) return failure(API_ERRORS.NO_AVAILABLE_COLOR);
  const member: Member = { githubId: session.user.id, githubLogin: session.user.githubLogin, studyId: invitation.studyId, displayName: session.user.name ?? session.user.githubLogin, role: "MEMBER", status: "ACTIVE", color, joinedAt: new Date().toISOString() };
  await writeJson("members.json", [...members, member], `feat: accept invitation ${code}`);
  await writeJson("invitations.json", invitations.map((item) => item.code === code ? { ...item, status: "ACCEPTED", acceptedBy: session.user.id } : item), `feat: accept invitation ${code}`);
  return success(member, { status: 201 });
}
