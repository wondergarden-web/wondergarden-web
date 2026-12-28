import type { Metadata } from "next";
import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { buildRecordSettings } from "@/features/study/grove";
import { loadStudy } from "@/features/study/load-study";
import { buildMyProgress } from "@/features/study/my-progress";
import { RetryProblems } from "@/features/study/retry-problems";

export const metadata: Metadata = { title: "다시 풀기 | WonderGarden" };

// 도움을 받았거나 더 풀어볼 문제를 날짜 순서로 보여주는 화면입니다.
export default async function RecommendationsPage() {
  const [{ me, study, members, problems, records, myRecords, plan, today }, design] =
    await Promise.all([loadStudy(), getDesign()]);
  const { calendar, retries, retryCount } = buildMyProgress({
    study,
    problems,
    records: myRecords,
    today,
    plan,
  });

  const settings = buildRecordSettings({ study, me, members, problems, records, today, design });

  return (
    <StudyShell
      design={design}
      current="다시 풀기"
      isAdmin={me.role === "ADMIN"}
      retryCount={retryCount}
    >
      <RetryProblems
        studyId={study.id}
        calendar={calendar}
        retries={retries}
        plan={plan}
        settings={settings}
      />
    </StudyShell>
  );
}
