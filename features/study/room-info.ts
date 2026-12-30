import type { Member, Study } from "@/types/study";
import { dayLabel, daysBetween } from "./date";
import { retryDaysOf } from "./grove";
import { getPeriods, toPeriods } from "./period";

/** 메인 화면에서 바로 보여 주는 규칙과 방 설정 */
export type RoomInfo = { rules: string; facts: { label: string; value: string }[] };

type RoomInput = { study: Study; members: Member[]; today: string };

export function buildRoomInfo({ study, members, today }: RoomInput): RoomInfo {
  const { startDate, finalGoalDate, maxMembers } = study;
  const facts: RoomInfo["facts"] = [];
  if (startDate && finalGoalDate) {
    const target = toPeriods(study.milestones).reduce((sum, period) => sum + period.targetCount, 0);
    const days = daysBetween(startDate, finalGoalDate) + 1;
    facts.push({ label: "기간", value: `${dayLabel(startDate)} ~ ${dayLabel(finalGoalDate)}` });
    facts.push({ label: "목표", value: target > 0 ? `${days}일 동안 ${target}문제` : `${days}일` });
  }
  const period = getPeriods(study, today).find(
    ({ startDate: from, endDate }) => from <= today && today <= endDate,
  );
  if (period) {
    facts.push({
      label: "이번 주기",
      value: `${dayLabel(period.endDate)}까지 공통 ${period.commonCount}문제`,
    });
  }
  const retryDays = retryDaysOf(study);
  facts.push({ label: "다시 풀기", value: retryDays ? `${retryDays}일 뒤` : "사용 안 함" });
  facts.push({
    label: "멤버",
    value: maxMembers ? `${members.length}명 / 최대 ${maxMembers}명` : `${members.length}명`,
  });
  return { rules: study.rules ?? "", facts };
}
