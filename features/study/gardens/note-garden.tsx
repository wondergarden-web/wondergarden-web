"use client";

import Link from "next/link";
import { AppNav } from "@/components/app-nav";
import { Notebook } from "@/components/notebook";
import { CastleIcon } from "@/components/ui/castle-icon";
import { GardenMap } from "@/features/garden/garden-map";
import { SeasonBar } from "@/features/garden/season-bar";
import { useSeason } from "@/features/garden/use-season";
import { MonthCalendar } from "../month-calendar";
import { TodoList } from "../todo-list";
import { recordHref, type GardenProps } from "./garden-props";

// 노트와 메뉴가 가리는 자리를 빼고 성을 놓습니다.
function insets({ width }: { width: number }) {
  return width >= 960
    ? { left: 470, right: width < 1320 ? 230 : 150, top: 90, bottom: 180 }
    : { left: 0, right: 0, top: 80, bottom: 130 };
}

export function NoteGarden({ month, today, members, me, progress }: GardenProps) {
  const season = useSeason(members, today);
  const { remaining, todayDone, dailyGoal } = progress;
  const myShare = members.find((member) => member.id === me.id)?.shares.at(-1) ?? 0;
  const percent = Math.round(myShare * 100);

  return (
    <main className="relative lg:h-(--page-height) lg:min-h-[850px] lg:overflow-hidden">
      <section className="relative h-[640px] overflow-hidden lg:absolute lg:inset-0 lg:h-auto">
        <p
          aria-hidden
          className="absolute inset-0 flex flex-col justify-between note-word select-none"
        >
          <span>{month}월의</span>
          <span>정원</span>
        </p>
        <GardenMap
          design="note"
          members={members}
          shares={season.shares}
          title={`${month}월 ${Math.floor(season.day)}일의 꽃밭`}
          insets={insets}
          labelClass="sticker-text text-[1.1875rem]"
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
          className="absolute inset-x-4 top-2 note-season rounded-full bg-primary text-on-primary shadow-float lg:right-13 lg:left-auto lg:w-99"
        />
        <Link
          href={recordHref(progress)}
          className="absolute right-4 bottom-3 note-disc lg:right-14 lg:bottom-30"
        >
          <span>
            <strong className="text-[1.375rem] leading-tight sticker-text tracking-tighter lg:text-[2.25rem]">
              문제 인증
            </strong>
            <span className="text-small font-bold text-(--ink-strong) lg:text-body">
              {remaining > 0 ? `오늘 ${remaining}문제 남음` : "오늘은 다 했어요"}
            </span>
          </span>
        </Link>
      </section>

      <Notebook className="mx-4 mt-6 mb-7 ml-8 lg:absolute lg:top-2 lg:bottom-28 lg:left-13 lg:m-0 lg:w-100">
        <div className="grid h-full content-between gap-3 lg:overflow-y-auto">
          <div className="flex items-center gap-3.5">
            <span className="grid size-15 place-items-center rounded-full border-4 border-primary bg-(image:--holo)">
              <CastleIcon size={42} />
            </span>
            <h1 className="flex-1 truncate border-b-3 border-primary pb-1 text-[1.5rem] font-bold">
              {me.name}
            </h1>
          </div>
          <Gauge
            badge={`${todayDone}/${dailyGoal}`}
            label="오늘 인증"
            value={todayDone / Math.max(1, dailyGoal)}
          />
          <Gauge badge={`${percent}`} label={`${month}월에 피운 꽃밭 (%)`} value={myShare} />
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
            <h2 className="mb-1.5 text-center text-heading">{month}월 인증</h2>
            <MonthCalendar calendar={progress.calendar} />
          </section>
        </div>
      </Notebook>

      <div className="px-4 pb-6 lg:absolute lg:inset-x-13 lg:bottom-7 lg:p-0">
        <AppNav current="정원" isAdmin={me.isAdmin} retryCount={progress.retryCount} />
      </div>
    </main>
  );
}

function Gauge({ badge, label, value }: { badge: string; label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        className="grid size-12 shrink-0 place-items-center stamp bg-primary font-bold text-on-primary tabular-nums"
      >
        {badge}
      </span>
      <div className="flex-1">
        <p className="text-caption font-bold">{label}</p>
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
