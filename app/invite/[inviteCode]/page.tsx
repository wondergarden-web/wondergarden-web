import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { readJson } from "@/lib/github/data-repository";
import type { Invitation } from "@/types/study";
import { AcceptInvitationButton } from "@/components/onboarding/accept-invitation-button";

export default async function InvitePage({ params }: { params: Promise<{ inviteCode: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const { inviteCode } = await params;
  const invitations = await readJson<Invitation[]>("invitations.json", []);
  const invitation = invitations.find((item) => item.code === inviteCode && item.status === "PENDING");
  if (!invitation) return <main className="p-10">유효하지 않거나 만료된 초대입니다.</main>;
  return <main className="flex min-h-screen items-center justify-center px-6"><section className="rounded-3xl bg-white p-8 text-center shadow-sm"><p className="text-sm font-semibold text-emerald-700">INVITATION</p><h1 className="mt-3 text-3xl font-bold">스터디에 초대되었습니다</h1><p className="mt-3 text-slate-600">초대를 수락하면 팀에 가입됩니다.</p><AcceptInvitationButton code={inviteCode} /></section></main>;
}
