import type { Metadata } from "next";
import { loadStudy } from "@/features/study/load-study";
import { MemberManagement } from "@/features/study/member-management";
import { RoomScreen } from "@/features/study/room-screen";

export const metadata: Metadata = { title: "멤버 | WonderGarden" };

// 멤버를 보고, 방장이면 위임하거나 내보내는 화면입니다.
export default async function MembersPage() {
  const { study, members, me } = await loadStudy();
  return (
    <RoomScreen
      tab="멤버"
      title={
        <>
          멤버 <b>{members.length}명</b>
        </>
      }
      note={study.maxMembers ? `최대 ${study.maxMembers}명까지 함께할 수 있어요.` : undefined}
    >
      <MemberManagement studyId={study.id} members={members} isAdmin={me.role === "ADMIN"} />
    </RoomScreen>
  );
}
