import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Card } from "@/components/ui/card";
import { JoinCard } from "@/features/onboarding/join-card";
import { getPreviewStore, getPreviewUserId } from "@/features/preview/preview-store";
import { readJson } from "@/lib/github/data-repository";
import type { Invitation, Member, Study } from "@/types/study";

export const metadata: Metadata = { title: "스터디 초대 | WonderGarden" };

type PageProps = { params: Promise<{ inviteCode: string }> };

export default async function InvitePage({ params }: PageProps) {
  const { inviteCode } = await params;
  const invite = (await getPreviewUserId()) ? getPreviewStore() : await loadInvite(inviteCode);

  if (!invite) {
    return (
      <main className="mx-auto grid min-h-(--page-height) max-w-lg content-center px-4">
        <Card className="text-center">
          <h1 className="text-heading">쓸 수 없는 초대 링크예요</h1>
          <p className="mt-3 text-muted">
            이미 쓴 링크이거나 기한이 지났어요. 방장에게 새 링크를 받아 주세요.
          </p>
        </Card>
      </main>
    );
  }

  const { study, members } = invite;
  return (
    <JoinCard
      code={inviteCode}
      study={study}
      adminName={members.find((member) => member.role === "ADMIN")?.displayName ?? "방장"}
      memberCount={members.length}
    />
  );
}

async function loadInvite(code: string) {
  const session = await auth();
  if (!session?.user) redirect(`/login?callbackUrl=${encodeURIComponent(`/invite/${code}`)}`);

  const invitations = await readJson<Invitation[]>("invitations.json", []);
  const invitation = invitations.find((item) => item.code === code && item.status === "PENDING");
  if (!invitation || new Date(invitation.expiresAt) < new Date()) return null;

  const [study, allMembers] = await Promise.all([
    readJson<Study | null>(`studies/${invitation.studyId}.json`, null),
    readJson<Member[]>("members.json", []),
  ]);
  if (!study) return null;
  const members = allMembers.filter(
    (member) => member.studyId === study.id && member.status === "ACTIVE",
  );
  return { study, members };
}
