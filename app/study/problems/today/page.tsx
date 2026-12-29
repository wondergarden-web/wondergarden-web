import type { Metadata } from "next";
import { isDateString } from "@/lib/date";
import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { buildRecordSettings } from "@/features/study/grove";
import { loadStudy } from "@/features/study/load-study";
import { buildMyProgress } from "@/features/study/my-progress";
import { getPeriods, openPeriods } from "@/features/study/period";
import { TodayProblems } from "@/features/study/today-problems";

export const metadata: Metadata = { title: "문제 인증 | WonderGarden" };

type PageProps = {
  searchParams: Promise<{ problem?: string | string[]; date?: string | string[] }>;
};

// 오늘의 공통 문제와 개인 문제를 보고 풀이를 기록하는 화면입니다.
export default async function TodayProblemsPage({ searchParams }: PageProps) {
  const [{ me, study, members, problems, records, myRecords, plan, today }, query, design] =
    await Promise.all([loadStudy(), searchParams, getDesign()]);
  const { retryCount } = buildMyProgress({ study, problems, records: myRecords, today, plan });
  // 달력에서 날짜를 누르면 ?date=로 들어옵니다.
  const date = isDateString(query.date) ? query.date : today;
  const isAdmin = me.role === "ADMIN";
  const periods = getPeriods(study, today);
  const period = periods.find((item) => item.startDate <= date && date <= item.endDate);
  // 내 기록과 이번에 보여 줄 문제의 기록만 보내서, 기록이 쌓여도 화면이 무거워지지 않게 합니다.
  const shownIds = new Set(
    problems
      .filter((item) =>
        period ? period.startDate <= item.date && item.date <= period.endDate : item.date === date,
      )
      .map(({ id }) => id),
  );
  const shownRecords = records.filter(
    (record) => record.memberId === me.githubId || shownIds.has(record.problemId),
  );
  const settings = buildRecordSettings({ study, me, members, problems, records, today, design });
  const { members: colors } = settings.map;
  const solvers = Object.fromEntries(
    colors.map((item) => [item.id, { name: item.name, color: item }]),
  );

  return (
    <StudyShell design={design} current="문제 인증" retryCount={retryCount}>
      <TodayProblems
        key={date}
        studyId={study.id}
        myId={me.githubId}
        isAdmin={isAdmin}
        today={today}
        initialDate={date}
        period={period}
        plan={plan}
        periods={openPeriods(periods, today)}
        settings={settings}
        solvers={solvers}
        problems={problems}
        records={shownRecords}
        initialProblemId={typeof query.problem === "string" ? query.problem : undefined}
      />
    </StudyShell>
  );
}
