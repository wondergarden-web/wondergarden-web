"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { ALGORITHM_LABELS } from "./algorithm-type";
import { PagedList } from "./paged-list";
import { MonthCalendar } from "./month-calendar";
import { addDays, dayLabel } from "./date";
import type { DayPlan } from "./day-plan";
import type { RecordSettings } from "./grove";
import type { Calendar, RetryGroup, RetryItem } from "./my-progress";
import { prefersCalm } from "@/features/garden/prefers-calm";
import { MoveToast } from "./move-toast";
import { DateDialog, object, SwapDialog } from "./move-dialogs";
import { ProblemMenu, type ProblemAction } from "./problem-menu";
import { RecordForm } from "./record-form";
import { saveDates } from "./save-dates";
import { LevelMark } from "./level-mark";
import { levelLabel } from "./study-level";
import { toWebUrl } from "./url";

type Section = { title: string; groups: RetryGroup[]; widePageSize?: number };

// 넓은 화면에서는 날짜가 정해진 문제를 왼쪽에, 골라서 푸는 문제를 오른쪽에 둡니다.
const COLUMNS: Section[][] = [
  [
    { title: "밀린 문제", groups: ["late"] },
    { title: "오늘·예정", groups: ["today", "upcoming"] },
  ],
  // 왼쪽 두 묶음과 높이가 비슷하도록 여섯 개씩 보여 줍니다.
  [{ title: "선택해서 다시 풀기", groups: ["anytime"], widePageSize: 6 }],
];

/** 목록 자리가 두 줄로 나뉠 만큼 넓은지 확인합니다. 아래 @3xl(48rem)과 같은 기준입니다. */
function useIsWide(ref: RefObject<HTMLElement | null>, place: string) {
  const [isWide, setIsWide] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setIsWide(entry.contentRect.width >= 768));
    observer.observe(ref.current);
    return () => observer.disconnect();
    // 목록이 다른 자리로 옮겨지면 새로 그려진 상자를 다시 잽니다.
  }, [ref, place]);
  return isWide;
}

type RetryProblemsProps = {
  studyId: string;
  calendar: Calendar;
  retries: RetryItem[];
  /** 내가 전에 옮긴 날짜 */
  plan: DayPlan;
  settings: RecordSettings;
};

export function RetryProblems({ studyId, calendar, retries, plan, settings }: RetryProblemsProps) {
  const router = useRouter();
  const listRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<RetryItem | null>(null);
  const isWide = useIsWide(listRef, selected ? "side" : "main");
  const [moving, setMoving] = useState<{ kind: "swap" | "date"; item: RetryItem } | null>(null);
  const [moved, setMoved] = useState<{ text: string; undo?: Record<string, string | null> } | null>(
    null,
  );
  const panelRef = useRef<HTMLElement>(null);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  // 저장 직후 서버 데이터가 아직 갱신되지 않았어도 방금 푼 문제는 목록에서 뺍니다.
  const items = retries.filter((item) => !doneIds.includes(item.problem.id));
  const columns = COLUMNS.map((sections) =>
    sections
      .map((section) => ({
        ...section,
        rows: items.filter((item) => section.groups.includes(item.group)),
      }))
      .filter(({ rows }) => rows.length > 0),
  ).filter((sections) => sections.length > 0);
  const dueCount = items.filter(({ group }) => group === "late" || group === "today").length;

  const { today } = settings;
  const tomorrow = addDays(today, 1);
  /** 오늘부터 2주 */
  const openDates = Array.from({ length: 14 }, (_, i) => addDays(today, i));

  async function move(dates: Record<string, string | null>, text: string, isUndo = false) {
    setMoving(null);
    const undo = Object.fromEntries(Object.keys(dates).map((id) => [id, plan[id] ?? null]));
    const error = await saveDates(studyId, dates);
    setMoved(error ? { text: error } : isUndo ? null : { text, undo });
    router.refresh();
  }

  function actionsOf(item: RetryItem): ProblemAction[] {
    const { id, title } = item.problem;
    const actions: ProblemAction[] = [
      {
        label: "날짜 변경하기",
        path: "M4.5 6.5h15v13h-15zM4.5 11h15M8.5 4v4M15.5 4v4",
        onPick: () => setMoving({ kind: "date", item }),
      },
    ];
    if (item.group === "late" || item.group === "today") {
      actions.unshift(
        {
          label: "내일로 미루기",
          isMain: true,
          path: "M4 12h16M14 6l6 6-6 6",
          onPick: () => void move({ [id]: tomorrow }, `${title}${object(title)} 내일로 미뤘어요`),
        },
        {
          label: "다른 문제로 변경하기",
          path: "M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4",
          onPick: () => setMoving({ kind: "swap", item }),
        },
      );
    }
    return actions;
  }

  /** 목록이 옆으로 비켜나면서 기록 칸이 열리고 닫힙니다. 움직임은 globals.css의 retry-*에 있습니다. */
  function open(item: RetryItem | null, after?: () => void) {
    const update = () => {
      setSelected(item);
      after?.();
    };
    // 이미 열려 있으면 자리는 그대로이고 내용만 바뀝니다.
    if (!document.startViewTransition || prefersCalm() || (item && selected)) update();
    else {
      const root = document.documentElement;
      root.dataset.moving = "panel";
      void document
        .startViewTransition(() => flushSync(update))
        .finished.finally(() => delete root.dataset.moving);
    }
    // 좁은 화면에서는 기록 칸이 목록 위에 있어서 그 자리로 올려 줍니다.
    if (item && !window.matchMedia("(min-width: 56rem)").matches) {
      requestAnimationFrame(() => panelRef.current?.scrollIntoView({ block: "start" }));
    }
  }

  /** 바꾼 문제 대신 지금 문제를 풀 날 */
  const swapDate = ({ group, dueDate }: RetryItem) =>
    group === "upcoming" && dueDate > today ? dueDate : tomorrow;

  // 미루거나 바꾸면 그 문제는 오늘 할 일이 아니므로 기록 칸을 닫습니다.
  const panelActions = (selected ? actionsOf(selected) : []).map((action) => ({
    ...action,
    onPick: () => open(null, action.onPick),
  }));
  const selectedUrl = selected && toWebUrl(selected.problem.url);
  const lists = (
    <div ref={listRef} className="retry-lists @container grid gap-6">
      {items.length === 0 && (
        <p className="rounded-card surface p-8 text-center text-muted">
          아직 다시 풀 문제가 없어요. 문제를 기록하면 여기에 표시돼요.
        </p>
      )}
      <div className={`grid gap-6 ${columns.length > 1 ? "@3xl:grid-cols-2" : ""}`}>
        {columns.map((sections) => (
          <div key={sections[0].title} className="grid min-w-0 content-start gap-6">
            {sections.map(({ title, rows, widePageSize }) => (
              <PagedList key={title} title={title} pageSize={isWide ? widePageSize : undefined}>
                {rows.map((item) => (
                  <RetryRow
                    key={item.problem.id}
                    item={item}
                    isSelected={item.problem.id === selected?.problem.id}
                    actions={actionsOf(item)}
                    onStart={() => open(item)}
                  />
                ))}
              </PagedList>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="workspace">
      <div className="workspace-side">
        <h1 className="title-line text-title">
          {dueCount > 0 ? (
            <>
              다시 풀 문제가 <br className="title-break" />
              <b>{dueCount}개</b> 있어요
            </>
          ) : (
            <>
              오늘 다시 풀 문제는 <br className="title-break" />
              <b>없어요</b>
            </>
          )}
        </h1>
        <p className="mt-4 text-muted meadow-text">
          {settings.retryAfterDays === null ? (
            "이 스터디는 다시 풀기 추천을 사용하지 않아요."
          ) : (
            <>
              AI 도움을 받았거나 관련 문제를 더 풀어봐야 하는 문제는{" "}
              <br className="max-sm:hidden" />
              {settings.retryAfterDays}일 뒤에 다시 추천돼요.
            </>
          )}
        </p>
        {selected ? (
          <div className="mt-8 max-[56rem]:hidden">{lists}</div>
        ) : (
          <section className="calendar-sheet mt-8 max-w-md">
            <MonthCalendar calendar={calendar} />
          </section>
        )}
      </div>

      {selected ? (
        <div className="workspace-below grid min-w-0 content-start gap-6">
          <section
            ref={panelRef}
            aria-label={`${selected.problem.title} 다시 풀기`}
            className="workspace-sheet retry-panel scroll-mt-4 rounded-card surface p-6 shadow-float sm:p-8"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => open(null)}
                className="-ml-2 flex min-h-11 items-center gap-1.5 rounded-button px-2 font-bold hover:bg-soft"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M10 3 5 8l5 5" />
                </svg>
                목록으로
              </button>
              {selectedUrl && (
                <a
                  href={selectedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 items-center font-bold underline underline-offset-4"
                >
                  문제 페이지 열기
                </a>
              )}
            </div>
            <RecordForm
              key={selected.problem.id}
              studyId={studyId}
              problem={selected.problem}
              settings={settings}
              actions={panelActions}
              isRetry
              onSaved={() => {
                const { id, title } = selected.problem;
                open(null, () => {
                  setDoneIds((prev) => [...prev, id]);
                  setMoved({ text: `${title}${object(title)} 다시 풀었어요` });
                });
                router.refresh();
              }}
            />
          </section>
          <div className="min-[56rem]:hidden">{lists}</div>
        </div>
      ) : (
        <div className="workspace-below min-w-0">{lists}</div>
      )}

      {moving?.kind === "swap" && (
        <SwapDialog
          problem={moving.item.problem}
          candidates={items
            .filter(
              ({ group, solvedDate }) =>
                (group === "upcoming" || group === "anytime") && solvedDate < today,
            )
            .map((item) => ({ ...item.problem, date: swapDate(item) }))}
          onPick={(other) =>
            void move(
              { [moving.item.problem.id]: other.date, [other.id]: today },
              `${other.title}${object(other.title)} 오늘 풀기로 변경했어요`,
            )
          }
          onClose={() => setMoving(null)}
        />
      )}
      {moving?.kind === "date" && (
        <DateDialog
          problem={moving.item.problem}
          note="앞으로 2주 안에서 선택할 수 있어요."
          dates={openDates.filter(
            (day) => day > moving.item.solvedDate && day !== moving.item.dueDate,
          )}
          totalOf={(day) =>
            items.filter(({ group, dueDate }) => group !== "anytime" && dueDate === day).length
          }
          onPick={(day) => {
            const { id, title } = moving.item.problem;
            void move({ [id]: day }, `${title}${object(title)} ${dayLabel(day)}로 변경했어요`);
          }}
          onClose={() => setMoving(null)}
        />
      )}
      {moved && (
        <MoveToast
          text={moved.text}
          onUndo={moved.undo && (() => void move(moved.undo!, "", true))}
          onClose={() => setMoved(null)}
        />
      )}
    </div>
  );
}

type RetryRowProps = {
  item: RetryItem;
  /** 지금 기록 칸에 열려 있는 문제 */
  isSelected: boolean;
  actions: ProblemAction[];
  onStart: () => void;
};

function RetryRow({ item, isSelected, actions, onStart }: RetryRowProps) {
  const { problem, studyLevel, group } = item;
  const isDue = group === "late" || group === "today";

  return (
    <li
      className={`flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-card border-(length:--outline-width) surface px-5 py-3 @xl:flex-nowrap ${isSelected ? "border-pick shadow-pick" : "border-outline"} ${group === "late" && !isSelected ? "shadow-(--shadow-late)" : ""}`}
    >
      <div className="min-w-0 flex-1">
        <h3
          className="text-[1.25rem] leading-snug font-bold break-words @xl:truncate"
          title={problem.title}
        >
          {problem.title}
        </h3>
        <p className="mt-0.5 flex items-center gap-1.5 text-small break-keep text-muted">
          <LevelMark level={studyLevel} size={20} />
          <span className="min-w-0 @xl:truncate">{levelLabel(studyLevel)}</span>
        </p>
      </div>
      {/* 자리가 좁으면 태그가 카드 아랫줄을 통째로 씁니다. */}
      <div className="order-last flex w-full flex-wrap items-center gap-2 @xl:order-none @xl:w-auto @xl:shrink-0">
        {problem.algorithmTypes.map((type) => (
          <Tag key={type}>{ALGORITHM_LABELS[type]}</Tag>
        ))}
        {group !== "anytime" && (
          <Tag tone={group === "late" ? "highlight" : "neutral"}>{dueLabel(item)}</Tag>
        )}
      </div>
      <Button
        variant={isDue ? "primary" : "secondary"}
        onClick={onStart}
        disabled={isSelected}
        className="shrink-0"
      >
        {isSelected ? "푸는 중" : group === "upcoming" ? "미리 풀기" : "다시 풀기"}
      </Button>
      <ProblemMenu title={problem.title} problemId={problem.id} actions={actions} />
    </li>
  );
}

function dueLabel({ group, daysLeft, dueDate }: RetryItem) {
  if (group === "late") return `${-daysLeft}일 지남`;
  if (group === "today") return "오늘";
  return dayLabel(dueDate);
}
