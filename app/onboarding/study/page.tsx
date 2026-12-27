import type { Metadata } from "next";
import { RoomForm } from "@/features/onboarding/room-form";
import { toKstDate } from "@/features/study/date";

export const metadata: Metadata = { title: "스터디 만들기 | WonderGarden" };

// 시작날짜의 기본값이 오늘이라서 열 때마다 새로 그립니다.
export const dynamic = "force-dynamic";

export default function StudyOnboardingPage() {
  return <RoomForm today={toKstDate(new Date())} />;
}
