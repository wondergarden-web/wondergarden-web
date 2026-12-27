import type { Metadata } from "next";
import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { buildRecordSettings } from "@/features/study/grove";
import { loadStudy } from "@/features/study/load-study";
import { buildMyProgress } from "@/features/study/my-progress";
import { getPeriods, isOpenCommon, openPeriods } from "@/features/study/period";
import { TodayProblems } from "@/features/study/today-problems";

export const metadata: Metadata = { title: "문제 인증 | WonderGarden" };

type PageProps = { searchParams: Promise<{ problem?: string | string[] }> };

// 오늘의 공통 문제와 개인 문제를 보고 풀이를 기록하는 화면입니다.
export default async function TodayProblemsPage({ searchParams }: PageProps) {
  const [{ me, study, members, problems, records, myRecords, today }, { problem }, design] =
    await Promise.all([loadStudy(), searchParams, getDesign()]);
  const { retryCount } = buildMyProgress({ study, problems, records: myRecords, today });
  const isAdmin = me.role === "ADMIN";
  const periods = getPeriods(study, today);
  const todayProblems = problems.filter((item) =>
    item.isCommon
      ? isOpenCommon(item, periods, today)
      : item.date === today && item.createdBy === me.githubId,
  );

  return (
    <StudyShell design={design} current="문제 인증" isAdmin={isAdmin} retryCount={retryCount}>
      <TodayProblems
        studyId={study.id}
        myId={me.githubId}
        isAdmin={isAdmin}
        today={today}
        periods={openPeriods(periods, today)}
        settings={buildRecordSettings({ study, me, members, today, design })}
        names={Object.fromEntries(members.map((m) => [m.githubId, m.displayName]))}
        problems={todayProblems}
        registered={problems}
        records={records}
        initialProblemId={typeof problem === "string" ? problem : undefined}
      />
    </StudyShell>
  );
}
