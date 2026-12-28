import type { Metadata } from "next";
import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";
import { buildMyProgress } from "@/features/study/my-progress";
import { TodayProblems } from "@/features/study/today-problems";

export const metadata: Metadata = { title: "문제 인증 | WonderGarden" };

type PageProps = { searchParams: Promise<{ problem?: string | string[]; date?: string }> };

// 오늘의 공통 문제와 개인 문제를 보고 풀이를 기록하는 화면입니다.
export default async function TodayProblemsPage({ searchParams }: PageProps) {
  const [{ me, study, members, problems, records, myRecords, today }, { problem, date }, design] =
    await Promise.all([loadStudy(), searchParams, getDesign()]);
  const { retryCount } = buildMyProgress({ study, problems, records: myRecords, today });
  const isAdmin = me.role === "ADMIN";
  const targetDate = typeof date === "string" ? date : today;
  const todayProblems = problems.filter(
    (item) => item.date === targetDate && (item.isCommon || item.createdBy === me.githubId),
  );
  const ids = new Set(todayProblems.map((item) => item.id));

  return (
    <StudyShell design={design} current="문제 인증" isAdmin={isAdmin} retryCount={retryCount}>
      <TodayProblems
        studyId={study.id}
        myId={me.githubId}
        isAdmin={isAdmin}
        today={targetDate}
        dailyGoal={study.dailyProblemCount}
        names={Object.fromEntries(members.map((m) => [m.githubId, m.displayName]))}
        problems={todayProblems}
        records={records.filter((record) => ids.has(record.problemId))}
        initialProblemId={typeof problem === "string" ? problem : undefined}
      />
    </StudyShell>
  );
}
