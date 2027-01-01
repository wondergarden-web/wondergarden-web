import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { AcceptInvitationButton } from "@/components/onboarding/accept-invitation-button";
import { cookies } from "next/headers";
import { invitationRepository } from "@/lib/repositories/invitation-repository";

export default async function InvitePage({ params }: { params: Promise<{ inviteCode: string }> }) {
  const session = await auth();
  const { inviteCode } = await params;
  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/invite/${inviteCode}`)}`);
  }
  if (!(await cookies()).get("wg-display-name")) {
    redirect(`/onboarding/profile?next=${encodeURIComponent(`/invite/${inviteCode}`)}`);
  }
  const invitation = await invitationRepository.findPendingByCode(inviteCode);
  if (!invitation || invitation.expiresAt < new Date()) return <main className="p-10">유효하지 않거나 만료된 초대입니다.</main>;
  return (
    <main className="flex min-h-(--page-height) items-center justify-center px-6">
      <Card className="p-8 text-center">
        <Eyebrow>INVITATION</Eyebrow>
        <h1 className="mt-3 text-title">스터디에 초대되었습니다</h1>
        <p className="mt-3 text-muted">초대를 수락하면 팀에 가입됩니다.</p>
        <AcceptInvitationButton code={inviteCode} />
      </Card>
    </main>
  );
}
