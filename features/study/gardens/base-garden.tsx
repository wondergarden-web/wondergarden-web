"use client";

import Link from "next/link";
import { AppNav } from "@/components/app-nav";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CloverIcon } from "@/components/ui/clover-icon";
import { GardenMap } from "@/features/garden/garden-map";
import { SeasonBar } from "@/features/garden/season-bar";
import { useSeason } from "@/features/garden/use-season";
import { MonthCalendar } from "../month-calendar";
import { rankingHref, RankingLink } from "../ranking-link";
import { RoomButtons } from "../room-buttons";
import { TodoList } from "../todo-list";
import { recordHref, type GardenProps } from "./garden-props";

// 제목, 오른쪽 카드, 아래쪽 막대가 가리는 자리를 빼고 성을 놓습니다.
function insets({ width }: { width: number }) {
  return width >= 900
    ? { left: 0, right: 420, top: 110, bottom: 120, isGrid: true }
    : { left: 0, right: 0, top: 110, bottom: 90, isGrid: true };
}

/** 수채화 숲 지도 위에서 멤버마다 덤불이 번지는 메인 화면입니다. */
export function BaseGarden({
  studyName,
  month,
  today,
  dayCount,
  marks,
  members,
  me,
  progress,
  room,
}: GardenProps) {
  const season = useSeason(members, today, marks);
  const { remaining, todayProblems, retryCount } = progress;
  const href = recordHref(progress);

  return (
    <main className="relative -mt-(--page-top) -mb-(--switch-height) grid gap-4 pb-6 max-sm:pb-24 min-[56rem]:h-dvh min-[56rem]:min-h-[850px] min-[56rem]:overflow-hidden min-[56rem]:pb-0">
      <AppNav current="정원" retryCount={retryCount} />
      <section className="relative overflow-hidden max-[56rem]:h-[680px] max-[56rem]:pt-16 min-[56rem]:absolute min-[56rem]:inset-0">
        <GardenMap
          design="base"
          members={members}
          shares={season.shares}
          pulse={season.beat}
          title={`${month}월 ${season.day}일의 숲 지도`}
          insets={insets}
          labelClass="sign rounded-xl px-4 py-1.5 text-caption lg:text-[1.1875rem]"
          hrefOf={rankingHref}
        />
        <div className="relative grid justify-items-center gap-3 px-3 pt-4 min-[56rem]:mr-[26.5rem] min-[56rem]:pt-22 min-[78rem]:pt-6">
          <h1 className="flex max-w-full items-center gap-3 text-[1.25rem] font-extrabold max-[56rem]:rounded-full max-[56rem]:px-5 max-[56rem]:py-2.5 max-[56rem]:sign min-[56rem]:text-[2.5rem] min-[56rem]:halo-text">
            <span className="min-[56rem]:hidden">
              <CloverIcon />
            </span>
            <span className="truncate">
              {studyName} – {month}월 지도
            </span>
            <span className="min-[56rem]:hidden">
              <CloverIcon />
            </span>
          </h1>
          <p className="px-3 halo-text min-[56rem]:hidden">
            {remaining > 0
              ? `${remaining}문제 더 풀면 숲이 번져요`
              : todayProblems.length > 0
                ? "오늘 문제를 다 풀었어요"
                : "첫 문제를 등록해 보세요"}
          </p>
        </div>
        <SeasonBar
          season={season}
          month={month}
          today={today}
          dayCount={dayCount}
          marks={marks}
          className="absolute inset-x-3 bottom-3 rounded-3xl sign sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:w-[min(32rem,90%)] sm:-translate-x-1/2 min-[56rem]:left-[calc(50%-13.25rem)] min-[56rem]:w-[calc((100%-26.5rem)*0.75)]"
        />
      </section>

      <aside className="relative grid content-start gap-4 px-4 min-[56rem]:absolute min-[56rem]:top-[calc(var(--menu-top)+4.25rem)] min-[56rem]:right-13.5 min-[56rem]:bottom-4 min-[56rem]:w-92 min-[56rem]:overflow-y-auto min-[56rem]:px-0.5">
        <RoomButtons room={room} isAdmin={me.isAdmin} />
        <Card>
          <h2 className="text-heading">오늘 할 일</h2>
          <TodoList progress={progress} />
          <Link href={href} className={buttonClass("primary", "mt-3 block text-center")}>
            {remaining > 0 ? "다음 문제 기록하기" : "문제 추가하러 가기"}
          </Link>
        </Card>
        <Card>
          <MonthCalendar
            calendar={progress.calendar}
            titleClass="text-heading"
            action={<RankingLink />}
          />
        </Card>
      </aside>
    </main>
  );
}
