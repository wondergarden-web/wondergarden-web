import type { Metadata } from "next";
import { LeaveStudyButton } from "@/features/study/leave-study-button";
import { loadStudy } from "@/features/study/load-study";
import { RoomScreen } from "@/features/study/room-screen";

export const metadata: Metadata = { title: "규칙 | WonderGarden" };

// 방장이 정한 규칙을 모든 멤버가 보는 화면입니다.
export default async function RulesPage() {
  const { me, study } = await loadStudy();
  return (
    <RoomScreen tab="규칙" title="스터디 규칙">
      <p className={`break-words whitespace-pre-wrap ${study.rules ? "" : "text-muted"}`}>
        {study.rules || "아직 등록된 규칙이 없어요."}
      </p>
      {me.role !== "ADMIN" && <LeaveStudyButton studyId={study.id} />}
    </RoomScreen>
  );
}
