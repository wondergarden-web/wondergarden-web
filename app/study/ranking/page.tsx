import type { Metadata } from "next";
import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { daysInMonth } from "@/features/study/date";
import { loadStudy } from "@/features/study/load-study";
import { buildMyProgress } from "@/features/study/my-progress";
import { buildRanking, firstMonthOf } from "@/features/study/ranking";
import { RankingBoard } from "@/features/study/ranking-board";

export const metadata: Metadata = { title: "순위 | WonderGarden" };

type PageProps = {
  searchParams: Promise<{ month?: string | string[]; member?: string | string[] }>;
};

// 한 달 동안 땅을 가장 많이 넓힌 순서를 보여주는 화면입니다.
export default async function RankingPage({ searchParams }: PageProps) {
  const [{ me, myRecords, ...data }, params, design] = await Promise.all([
    loadStudy(),
    searchParams,
    getDesign(),
  ]);
  const { today, records } = data;
  const currentMonth = today.slice(0, 7);
  const firstMonth = firstMonthOf(records, today);
  const asked = typeof params.month === "string" ? params.month : "";
  const isValid = /^\d{4}-(0[1-9]|1[0-2])$/.test(asked);
  const month = isValid && asked >= firstMonth && asked < currentMonth ? asked : currentMonth;
  const rows = buildRanking({ ...data, design, month });

  return (
    <StudyShell
      design={design}
      current="정원"
      isSubpage
      retryCount={buildMyProgress({ ...data, records: myRecords }).retryCount}
    >
      <RankingBoard
        month={month}
        firstMonth={firstMonth}
        currentMonth={currentMonth}
        daysLeft={daysInMonth(today) - Number(today.slice(8))}
        rows={rows}
        openId={rows.find(({ id }) => id === params.member)?.id}
        myId={me.githubId}
      />
    </StudyShell>
  );
}
