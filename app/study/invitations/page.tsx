import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { InvitationManagement } from "@/features/study/invitation-management";
import { loadStudy } from "@/features/study/load-study";
import { RoomScreen } from "@/features/study/room-screen";

export const metadata: Metadata = { title: "초대 | WonderGarden" };

// 방장이 초대 링크를 만들고 관리하는 화면입니다.
export default async function InvitationsPage() {
  const { study, me } = await loadStudy();
  if (me.role !== "ADMIN") redirect("/study/rules");
  return (
    <RoomScreen
      tab="초대"
      title="멤버 초대"
      note="링크 하나로 한 명만 들어올 수 있고, 7일 동안 쓸 수 있어요."
    >
      <InvitationManagement studyId={study.id} />
    </RoomScreen>
  );
}
