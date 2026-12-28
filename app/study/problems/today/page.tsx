import type { Metadata } from "next";
import { isDateString } from "@/lib/date";
import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { buildRecordSettings } from "@/features/study/grove";
import { loadStudy } from "@/features/study/load-study";
import { getPeriods, openPeriods } from "@/features/study/period";
import { TodayProblems } from "@/features/study/today-problems";

export const metadata: Metadata = { title: "문제 인증 | WonderGarden" };

type PageProps = {
  searchParams: Promise<{ problem?: string | string[]; date?: string | string[]; add?: string }>;
};

// 오늘의 공통 문제와 개인 문제를 보고 풀이를 기록하는 화면입니다.
export default async function TodayProblemsPage({ searchParams }: PageProps) {
  const [{ me, study, members, problems, records, plan, today }, query, design] = await Promise.all(
    [loadStudy(), searchParams, getDesign()],
  );
  // 달력에서 날짜를 누르면 ?date=로 들어옵니다.
  const date = isDateString(query.date) ? query.date : today;
  const periods = getPeriods(study, today);
  const settings = buildRecordSettings({ study, me, members, problems, records, today, design });
  const { members: colors } = settings.map;
  const solvers = Object.fromEntries(
    colors.map((item) => [item.id, { name: item.name, color: item }]),
  );

  return (
    <StudyShell design={design}>
      <TodayProblems
        key={`${date}${query.add}`}
        isAddingCommon={query.add === "common"}
        studyId={study.id}
        myId={me.githubId}
        today={today}
        initialDate={date}
        period={periods.find((item) => item.startDate <= date && date <= item.endDate)}
        plan={plan}
        periods={openPeriods(periods, today)}
        settings={settings}
        solvers={solvers}
        problems={problems}
        records={records}
        initialProblemId={typeof query.problem === "string" ? query.problem : undefined}
      />
    </StudyShell>
  );
}
