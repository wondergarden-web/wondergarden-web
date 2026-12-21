import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { readJson } from "@/lib/github/data-repository";
import type { Invitation, Member } from "@/types/study";

// 로그인 후 멤버·초대 상태에 따라 다음 화면으로 보냅니다.
export default async function AuthCheckPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const members = await readJson<Member[]>("members.json", []);
  if (members.some((item) => item.githubId === session.user.id && item.status === "ACTIVE")) redirect("/study");
  const invitations = await readJson<Invitation[]>("invitations.json", []);
  const invitation = invitations.find((item) => item.status === "PENDING" && new Date(item.expiresAt) > new Date());
  if (invitation) redirect(`/invite/${invitation.code}`);
  redirect("/onboarding/study");
}
