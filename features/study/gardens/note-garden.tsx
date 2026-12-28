"use client";

import Link from "next/link";
import { AppNav } from "@/components/app-nav";
import { Notebook } from "@/components/notebook";
import { CastleIcon } from "@/components/ui/castle-icon";
import { GardenMap } from "@/features/garden/garden-map";
import { SeasonBar } from "@/features/garden/season-bar";
import { useSeason } from "@/features/garden/use-season";
import { MonthCalendar } from "../month-calendar";
import { RankingLink } from "../ranking-link";
import { TodoList } from "../todo-list";
import { recordHref, type GardenProps } from "./garden-props";

// 노트와 메뉴가 가리는 자리를 빼고 성을 놓습니다.
function insets({ width, height }: { width: number; height: number }) {
  if (width < 740) return { left: 0, right: 0, top: 80, bottom: 130 };
  const left = width < 1000 ? 405 : width < 1264 ? 470 : 520;
  // 남은 자리가 세로로 길면 문제 인증 버튼 위쪽에, 아니면 그 왼쪽에 놓습니다.
  return width - left < height
    ? { left, right: 10, top: 90, bottom: 300 }
    : { left, right: width < 1760 ? 270 : 150, top: 120, bottom: 170 };
}

export function NoteGarden({ month, today, marks, members, me, progress }: GardenProps) {
  const season = useSeason(members, today);
  const { remaining, todayDone, dailyGoal } = progress;
  const myShare = members.find((member) => member.id === me.id)?.shares.at(-1) ?? 0;
  const percent = Math.round(myShare * 100);

  return (
    <main className="relative md:h-(--page-height) md:min-h-[860px] md:overflow-hidden">
      <h1 className="relative z-1 mb-3 w-fit px-5 text-[2.5rem] leading-tight sticker-text tracking-tight md:absolute md:top-0 md:left-9 md:m-0 md:px-0 md:text-[3.5rem] lg:left-13">
        {month}월의 정원
      </h1>
      <section className="relative h-[640px] overflow-hidden md:absolute md:inset-0 md:h-auto">
        <GardenMap
          design="note"
          members={members}
          shares={season.shares}
          title={`${month}월 ${Math.floor(season.day)}일의 꽃밭`}
          insets={insets}
          labelClass="sticker-text text-[1.375rem]"
          note={
            remaining > 0
              ? { memberId: me.id, text: `${remaining}문제 더 풀면 번져요` }
              : { memberId: me.id, text: "내 꽃밭이에요" }
          }
        />
        <SeasonBar
          season={season}
          month={month}
          today={today}
          marks={marks}
          className="absolute inset-x-4 top-2 note-season rounded-full bg-primary text-on-primary shadow-float md:right-9 md:left-auto md:w-76 lg:right-13 lg:w-99"
        />
        <Link
          href={recordHref(progress)}
          className="absolute right-4 bottom-3 note-disc md:right-9 md:bottom-30 lg:right-14"
        >
          <span>
            <strong className="text-[1.375rem] leading-tight sticker-text tracking-tighter md:text-[2.25rem]">
              문제 인증
            </strong>
            <span className="text-[0.8125rem] font-bold text-(--ink-strong) md:text-body">
              {remaining > 0 ? `오늘 ${remaining}문제 남음` : "오늘은 다 했어요"}
            </span>
          </span>
        </Link>
      </section>

      <Notebook className="mx-4 mt-6 mb-7 ml-8 md:absolute md:top-22 md:left-9 md:m-0 md:flex md:max-h-[calc(100%-13.5rem)] md:w-88 md:flex-col md:*:last:overflow-y-auto lg:left-13 lg:w-100 xl:w-112">
        <div className="grid gap-4">
          <div className="flex items-center gap-3.5">
            <span className="grid size-13 place-items-center rounded-full border-4 border-primary bg-(image:--holo)">
              <CastleIcon size={36} />
            </span>
            <p className="flex-1 truncate border-b-3 border-primary pb-1 text-[1.5rem] font-bold">
              {me.name}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Gauge
              badge={`${todayDone}/${dailyGoal}`}
              label="오늘 인증"
              value={todayDone / Math.max(1, dailyGoal)}
            />
            <Gauge badge={`${percent}%`} label="내 꽃밭" value={myShare} />
          </div>
          <section>
            <h2 className="text-center text-heading">오늘 할 일</h2>
            <div className="mt-1.5 rounded-card border-3 border-outline bg-white/80 px-4 py-0.5">
              <TodoList
                progress={progress}
                itemClass="border-dashed border-line [li:not(:last-child)>&]:border-b-2"
              />
            </div>
          </section>
          <section>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <h2 className="text-heading">{month}월 인증</h2>
              <RankingLink />
            </div>
            <MonthCalendar calendar={progress.calendar} />
          </section>
        </div>
      </Notebook>

      <div className="px-4 pb-6 md:absolute md:inset-x-9 md:bottom-7 md:p-0 lg:inset-x-13">
        <AppNav current="정원" isAdmin={me.isAdmin} retryCount={progress.retryCount} />
      </div>
    </main>
  );
}

function Gauge({ badge, label, value }: { badge: string; label: string; value: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden
        className="grid size-12 shrink-0 place-items-center stamp bg-primary font-bold text-on-primary"
      >
        <span className="number-center">{badge}</span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-small font-bold whitespace-nowrap">{label}</p>
        <div
          role="meter"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(value * 100)}
          className="mt-0.5 h-4 overflow-hidden rounded-full border-3 border-primary bg-primary"
        >
          <div
            className="h-full rounded-full bg-(image:--holo)"
            style={{ width: `${Math.min(100, value * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
