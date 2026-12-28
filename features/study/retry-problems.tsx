"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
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
  [{ title: "골라서 다시 풀기", groups: ["anytime"], widePageSize: 6 }],
];

/** 목록 자리가 두 줄로 나뉠 만큼 넓은지 확인합니다. 아래 @3xl(48rem)과 같은 기준입니다. */
function useIsWide(ref: RefObject<HTMLElement | null>) {
  const [isWide, setIsWide] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setIsWide(entry.contentRect.width >= 768));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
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
  const isWide = useIsWide(listRef);
  const [selected, setSelected] = useState<RetryItem | null>(null);
  const [moving, setMoving] = useState<{ kind: "swap" | "date"; item: RetryItem } | null>(null);
  const [moved, setMoved] = useState<{ text: string; undo?: Record<string, string | null> } | null>(
    null,
  );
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
        label: "날짜 고르기",
        path: "M4.5 6.5h15v13h-15zM4.5 11h15M8.5 4v4M15.5 4v4",
        onPick: () => setMoving({ kind: "date", item }),
      },
    ];
    if (item.group === "late" || item.group === "today") {
      actions.unshift(
        {
          label: "내일로 미루기",
          path: "M4 12h16M14 6l6 6-6 6",
          onPick: () => void move({ [id]: tomorrow }, `${title}${object(title)} 내일로 미뤘어요`),
        },
        {
          label: "다른 문제로 바꾸기",
          path: "M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4",
          onPick: () => setMoving({ kind: "swap", item }),
        },
      );
    }
    return actions;
  }

  /** 바꾼 문제 대신 지금 문제를 풀 날 */
  const swapDate = ({ group, dueDate }: RetryItem) =>
    group === "upcoming" && dueDate > today ? dueDate : tomorrow;

  return (
    <div className="workspace">
      <header className="workspace-head">
        <h1 className="text-title">
          {dueCount > 0 ? (
            <>
              다시 피울 문제가 <br className="title-break" />
              <b>{dueCount}개</b> 있어요
            </>
          ) : (
            <>
              오늘 다시 풀 문제는 <br className="title-break" />
              <b>없어요</b>
            </>
          )}
        </h1>
      </header>
      <div className="min-w-0">
        <p className="workspace-note">
          {settings.retryAfterDays === null ? (
            "이 스터디는 다시 풀기 추천을 쓰지 않아요."
          ) : (
            <>
              AI 도움을 받았거나 관련 문제를 더 풀어봐야 하는 문제는 <br />
              {settings.retryAfterDays}일 뒤에 다시 추천됩니다.
            </>
          )}
        </p>
        <div className="calendar-sheet">
          <MonthCalendar calendar={calendar} />
        </div>
      </div>

      <div ref={listRef} className="@container grid gap-6">
        {items.length === 0 && (
          <p className="rounded-card surface p-8 text-center text-muted">
            아직 다시 풀 문제가 없어요. 문제를 기록하면 여기에 모여요.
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
                      actions={actionsOf(item)}
                      onStart={() => setSelected(item)}
                    />
                  ))}
                </PagedList>
              ))}
            </div>
          ))}
        </div>
      </div>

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
              `${other.title}${object(other.title)} 오늘 풀기로 바꿨어요`,
            )
          }
          onClose={() => setMoving(null)}
        />
      )}
      {moving?.kind === "date" && (
        <DateDialog
          problem={moving.item.problem}
          note="앞으로 2주 안에서 고를 수 있어요."
          dates={openDates.filter(
            (day) => day > moving.item.solvedDate && day !== moving.item.dueDate,
          )}
          totalOf={(day) =>
            items.filter(({ group, dueDate }) => group !== "anytime" && dueDate === day).length
          }
          onPick={(day) => {
            const { id, title } = moving.item.problem;
            void move({ [id]: day }, `${title}${object(title)} ${dayLabel(day)}로 옮겼어요`);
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
      {selected && (
        <RetryDialog
          studyId={studyId}
          item={selected}
          settings={settings}
          onClose={() => setSelected(null)}
          onSaved={() => {
            setDoneIds((prev) => [...prev, selected.problem.id]);
            setSelected(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

type RetryRowProps = { item: RetryItem; actions: ProblemAction[]; onStart: () => void };

function RetryRow({ item, actions, onStart }: RetryRowProps) {
  const { problem, studyLevel, group } = item;
  const isDue = group === "late" || group === "today";

  return (
    <li
      className={`flex items-center gap-4 rounded-card border-(length:--outline-width) border-outline surface px-5 py-3 @max-xs:flex-wrap ${group === "late" ? "shadow-(--shadow-late)" : ""}`}
    >
      {/* 자리가 좁으면 태그가 글자 아래로, 더 좁으면 버튼도 맨 아래로 내려갑니다. */}
      <div className="flex min-w-0 flex-1 flex-col gap-2 @max-xs:basis-2/3 @xl:flex-row @xl:items-center @xl:gap-4">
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
        <div className="flex flex-wrap items-center gap-2 @xl:shrink-0">
          {problem.algorithmTypes.map((type) => (
            <Tag key={type}>{ALGORITHM_LABELS[type]}</Tag>
          ))}
          {group !== "anytime" && (
            <Tag tone={group === "late" ? "highlight" : "neutral"}>{dueLabel(item)}</Tag>
          )}
        </div>
      </div>
      <Button
        variant={isDue ? "primary" : "secondary"}
        onClick={onStart}
        className="shrink-0 @max-xs:order-last @max-xs:w-full"
      >
        {group === "upcoming" ? "미리 풀기" : "다시 풀기"}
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

type RetryDialogProps = {
  studyId: string;
  item: RetryItem;
  settings: RecordSettings;
  onClose: () => void;
  onSaved: () => void;
};

function RetryDialog({ studyId, item, settings, onClose, onSaved }: RetryDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const url = toWebUrl(item.problem.url);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={`${item.problem.title} 다시 풀기`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(44rem,calc(100vw-2rem))] rounded-card border-(length:--outline-width) border-outline surface p-6 backdrop:bg-black/50 sm:p-8"
    >
      <div className="mb-5 flex justify-between gap-3">
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center font-bold underline underline-offset-4"
          >
            문제 페이지 열기
          </a>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-button px-3 font-bold hover:bg-soft"
        >
          닫기
        </button>
      </div>
      <RecordForm
        studyId={studyId}
        problem={item.problem}
        settings={settings}
        isRetry
        onSaved={onSaved}
      />
    </dialog>
  );
}
