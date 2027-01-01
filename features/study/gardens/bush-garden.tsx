"use client";

import Link from "next/link";
import { AppNav } from "@/components/app-nav";
import { buttonClass } from "@/components/ui/button";
import { GardenMap } from "@/features/garden/garden-map";
import { SeasonBar } from "@/features/garden/season-bar";
import { useSeason } from "@/features/garden/use-season";
import { MonthCalendar } from "../month-calendar";
import { rankingHref, RankingLink } from "../ranking-link";
import { RoomButtons } from "../room-buttons";
import { TodoList } from "../todo-list";
import { recordHref, type GardenProps } from "./garden-props";

// 오른쪽 판과 아래 메뉴가 가리는 자리를 빼고 성을 놓습니다.
function insets({ width }: { width: number }) {
  return width >= 740
    ? { left: 10, right: width < 1000 ? 370 : width < 1264 ? 430 : 510, top: 170, bottom: 110 }
    : { left: 0, right: 0, top: 60, bottom: 60 };
}

export function BushGarden({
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
  const { remaining, todayDone, dailyGoal, weekDoneDays, retryCount } = progress;
  const stats = [
    ["오늘", `${todayDone}/${dailyGoal}`],
    ["이번 주", `${weekDoneDays}일`],
    ["다시 풀기", `${retryCount}`],
  ];

  return (
    <main className="relative grid gap-5 px-4 pb-6 md:block md:h-(--page-height) md:min-h-[860px] md:overflow-hidden md:p-0 md:[--panel:24rem] lg:[--panel:27.5rem] xl:[--panel:32rem]">
      <AppNav current="정원" retryCount={retryCount} />
      <h1 className="relative z-1 mt-3 ml-2 w-fit bush-title md:absolute md:top-4 md:left-6 md:m-0 lg:left-13">
        {month}월의
        <br />
        산타 마을
      </h1>
      <section className="relative -mx-4 h-[600px] md:absolute md:inset-0 md:m-0 md:h-auto">
        <GardenMap
          design="bush"
          members={members}
          shares={season.shares}
          pulse={season.beat}
          title={`${month}월 ${season.day}일의 산타 마을`}
          insets={insets}
          labelClass="text-[1.1875rem] surface rounded-md px-3.5 py-1 shadow-float"
          hrefOf={rankingHref}
        />
      </section>

      <aside className="relative md:absolute md:top-20 md:right-6 md:w-84 lg:right-11 lg:w-96 xl:w-112">
        <p className="flex items-center text-[1.5rem]">
          <span className="rounded-l-xl rounded-r bg-primary px-6 py-2 text-heading text-on-primary">
            이름
          </span>
          <i
            aria-hidden
            className="z-1 -mx-2 size-6.5 rounded-full border-7 border-primary bg-surface"
          />
          <strong className="flex-1 truncate bg-surface px-7 py-1 text-primary bush-ribbon">
            {me.name}
          </strong>
        </p>
        <div className="mt-3 grid gap-3 bush-panel">
          <dl className="grid grid-cols-3 gap-2.5 text-center">
            {stats.map(([label, value]) => (
              <div key={label} className="overflow-hidden rounded-xl surface">
                <dt className="bg-soft py-1 text-caption text-primary">{label}</dt>
                <dd className="py-0.5 text-[1.5rem] font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <RoomButtons room={room} isAdmin={me.isAdmin} />
          <section className="rounded-card surface px-4.5 pt-3 pb-4">
            <h2 className="text-[1.25rem] font-bold text-primary">오늘 할 일</h2>
            <TodoList progress={progress} />
            <Link
              href={recordHref(progress)}
              className={buttonClass("primary", "mt-2 block text-center")}
            >
              {remaining > 0 ? "문제 인증하기" : "문제 추가하러 가기"}
            </Link>
          </section>
          <section className="rounded-card surface px-4.5 pt-3 pb-3">
            <MonthCalendar
              calendar={progress.calendar}
              titleClass="text-[1.25rem] font-bold text-primary"
              action={<RankingLink />}
            />
          </section>
        </div>
      </aside>

      <SeasonBar
        season={season}
        month={month}
        today={today}
        dayCount={dayCount}
        marks={marks}
        className="rounded-control surface shadow-float md:absolute md:bottom-8 md:left-[calc((100%-var(--panel))/2)] md:w-[calc((100%-var(--panel))*0.75)] md:-translate-x-1/2"
      />
    </main>
  );
}
