import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Card } from "@/components/ui/card";
import { getDesign } from "@/features/design/get-design";
import { JoinCard } from "@/features/onboarding/join-card";
import { getPreviewStore, getPreviewUserId } from "@/features/preview/preview-store";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";
import { studyRepository } from "@/lib/repositories/study-repository";
import { findPendingInvitation } from "@/lib/services/auth-flow-service";
import type { Study } from "@/types/study";

export const metadata: Metadata = { title: "스터디 초대 | WonderGarden" };

type PageProps = { params: Promise<{ inviteCode: string }> };

export default async function InvitePage({ params }: PageProps) {
  const { inviteCode } = await params;
  const invite = (await getPreviewUserId()) ? getPreviewStore() : await loadInvite(inviteCode);

  if (!invite) {
    return (
      <main className="mx-auto grid min-h-(--page-height) max-w-lg content-center px-4">
        <Card className="text-center">
          <h1 className="text-heading">사용할 수 없는 초대 링크예요</h1>
          <p className="mt-3 text-muted">
            이미 사용했거나 기한이 지난 링크예요. 방장에게 새 링크를 받아 주세요.
          </p>
        </Card>
      </main>
    );
  }

  const { study, members } = invite;
  return (
    <JoinCard
      design={await getDesign()}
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

  // 스터디에서 쓸 이름을 먼저 정합니다.
  if (!(await cookies()).get("wg-display-name")) {
    redirect(`/onboarding/profile?next=${encodeURIComponent(`/invite/${code}`)}`);
  }

  const invitation = await findPendingInvitation(code);
  if (!invitation) return null;
  const [row, members] = await Promise.all([
    studyRepository.findById(invitation.studyId),
    studyMemberRepository.findActiveMembersAsDomain(invitation.studyId),
  ]);
  if (!row) return null;
  const study = {
    name: row.name,
    rules: row.rules ?? undefined,
    startDate: row.startDate ?? undefined,
    finalGoalDate: row.finalGoalDate ?? undefined,
    milestones: (row.milestones as Study["milestones"]) ?? undefined,
    maxMembers: row.maxMembers ?? undefined,
  };
  return { study, members };
}
