import type { StageMember } from "@/features/garden/use-season";
import type { MyProgress } from "../my-progress";
import type { RoomInfo } from "../room-info";

/** 디자인 버전마다 다른 메인 화면이 똑같이 받는 값입니다. */
export type GardenProps = {
  studyName: string;
  month: number;
  today: number;
  /** 이번 달의 날 수 */
  dayCount: number;
  /** 날짜 막대에 표시할 날 */
  marks: number[];
  members: StageMember[];
  me: { id: string; name: string; isAdmin: boolean };
  progress: MyProgress;
  room: RoomInfo;
};

/** 오늘 인증 화면으로 가는 주소. 남은 문제가 있으면 그 문제를 고른 채로 엽니다. */
export function recordHref({ todayProblems }: MyProgress) {
  const next = todayProblems.find((problem) => !problem.isDone);
  return next
    ? (`/study/problems/today?problem=${next.id}` as const)
    : ("/study/problems/today" as const);
}
