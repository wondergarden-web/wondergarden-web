import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { loadStudy } from "@/features/study/load-study";
import { RoomScreen } from "@/features/study/room-screen";
import { StudySettingsForm } from "@/features/study/study-settings-form";

export const metadata: Metadata = { title: "방 설정 | WonderGarden" };

// 방장만 스터디 설정을 바꾸는 화면입니다.
export default async function StudySettingsPage() {
  const { me, study, today } = await loadStudy();
  if (me.role !== "ADMIN") redirect("/study/rules");
  return (
    <RoomScreen tab="설정" title="방 설정" note="이미 종료된 주기는 변경할 수 없어요.">
      <StudySettingsForm study={study} today={today} />
    </RoomScreen>
  );
}
