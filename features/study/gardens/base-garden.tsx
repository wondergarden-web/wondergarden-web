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
import { RankingLink } from "../ranking-link";
import { TodoList } from "../todo-list";
import { recordHref, type GardenProps } from "./garden-props";

// 위쪽 팻말과 아래쪽 막대가 가리는 자리를 빼고 성을 놓습니다.
function insets({ width }: { width: number }) {
  return width >= 700
    ? { left: 0, right: 0, top: 120, bottom: 150, isGrid: true }
    : { left: 0, right: 0, top: 110, bottom: 90, isGrid: true };
}

/** 수채화 숲 지도 위에서 멤버마다 덤불이 번지는 메인 화면입니다. */
export function BaseGarden({ studyName, month, today, members, me, progress }: GardenProps) {
  const season = useSeason(members, today);
  const { remaining, todayProblems, retryCount } = progress;
  const href = recordHref(progress);

  return (
    <main className="grid gap-4 p-3 pt-0 sm:p-4 sm:pt-0 md:h-(--page-height) md:min-h-[760px] md:grid-cols-[minmax(0,1fr)_21rem] lg:grid-cols-[minmax(0,1fr)_23rem]">
      <section className="relative overflow-hidden rounded-[2rem] border-[2.5px] border-outline shadow-float max-md:h-[620px]">
        <GardenMap
          design="base"
          members={members}
          shares={season.shares}
          title={`${month}월 ${Math.floor(season.day)}일의 숲 지도`}
          insets={insets}
          labelClass="sign rounded-xl px-4 py-1.5 text-caption lg:text-[1.1875rem]"
        />
        <div className="relative grid justify-items-center gap-3 px-3 pt-4 sm:pt-6">
          <h1 className="flex max-w-full items-center gap-3 rounded-full px-5 py-2.5 text-[1.125rem] sign lg:gap-6 lg:px-8 lg:py-3 lg:text-[1.625rem]">
            <CloverIcon />
            <span className="truncate">
              {studyName} – {month}월 지도
            </span>
            <CloverIcon />
          </h1>
          <p className="px-3 halo-text lg:text-[1.375rem]">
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
          className="absolute inset-x-3 bottom-3 rounded-3xl sign sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:w-[min(32rem,90%)] sm:-translate-x-1/2"
        />
      </section>

      <aside className="grid content-start gap-4 sm:max-md:grid-cols-2 md:overflow-y-auto">
        <div className="sm:max-md:col-span-2">
          <AppNav current="정원" isAdmin={me.isAdmin} retryCount={retryCount} />
        </div>
        <Card>
          <h2 className="text-heading">오늘 할 일</h2>
          <TodoList progress={progress} />
          <Link href={href} className={buttonClass("primary", "mt-3 block text-center")}>
            {remaining > 0 ? "다음 문제 기록하기" : "문제 추가하러 가기"}
          </Link>
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-heading">{month}월 인증</h2>
            <RankingLink />
          </div>
          <MonthCalendar calendar={progress.calendar} />
        </Card>
      </aside>
    </main>
  );
}
