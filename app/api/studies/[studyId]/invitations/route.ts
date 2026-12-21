import { auth } from "@/auth";
import { readJson, writeJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import type { Invitation, Member } from "@/types/study";
import { API_ERRORS } from "@/lib/api-error";

export async function POST(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const { studyId } = await params;
  const members = await readJson<Member[]>("members.json", []);
  const admin = members.find((item) => item.studyId === studyId && item.githubId === session.user.id && item.role === "ADMIN" && item.status === "ACTIVE");
  if (!admin) return failure(API_ERRORS.FORBIDDEN, "관리자만 초대할 수 있습니다.");
  const invitations = await readJson<Invitation[]>("invitations.json", []);
  const invitation: Invitation = { code: `WG-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, studyId, createdBy: session.user.id, expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(), status: "PENDING" };
  await writeJson("invitations.json", [...invitations, invitation], `feat: create invitation for ${studyId}`);
  return success(invitation, { status: 201 });
}
