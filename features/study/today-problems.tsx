"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/plus-icon";
import type { Problem, StudyRecord } from "@/types/study";
import { addDays, dayLabel, weekdayOf } from "./date";
import { datesOf, type DayPlan } from "./day-plan";
import { DayStrip } from "./day-strip";
import { CommonProblemForm } from "./common-problem-form";
import type { RecordSettings } from "./grove";
import type { PeriodRange } from "./period";
import { MoveToast } from "./move-toast";
import { DateDialog, object, SwapDialog } from "./move-dialogs";
import { ProblemCard, type Solver } from "./problem-card";
import type { ProblemAction } from "./problem-menu";
import { ProblemForm } from "./problem-form";
import { saveDates } from "./save-dates";
import { RecordForm } from "./record-form";
import { RecordSummary } from "./record-summary";

const ADD_BUTTON = "flex flex-1 items-center justify-center gap-1.5 px-3";

type TodayProblemsProps = {
  studyId: string;
  myId: string;
  isAdmin: boolean;
  today: string;
  /** 처음에 보여 줄 날과, 그날이 들어 있는 주기 */
  initialDate: string;
  period?: PeriodRange;
  /** 내가 전에 옮긴 날짜 */
  plan: DayPlan;
  /** 이번 주기와 다음 주기 */
  periods: PeriodRange[];
  settings: RecordSettings;
  /** 멤버 id → 이름과 색 */
  solvers: Record<string, Solver>;
  /** 스터디에 등록된 모든 문제. date는 내가 풀기로 한 날입니다. */
  problems: Problem[];
  records: StudyRecord[];
  initialProblemId?: string;
};

// 저장 직후 서버 데이터가 아직 갱신되지 않았어도 방금 저장한 것이 보이도록 합칩니다.
function mergeById<T extends { id: string }>(saved: T[], added: T[]) {
  const ids = new Set(saved.map((item) => item.id));
  return [...saved, ...added.filter((item) => !ids.has(item.id))];
}

export function TodayProblems(props: TodayProblemsProps) {
  const { studyId, myId, isAdmin, today, period, periods, settings, solvers } = props;
  const router = useRouter();
  const [addedProblems, setAddedProblems] = useState<Problem[]>([]);
  const [addedRecords, setAddedRecords] = useState<StudyRecord[]>([]);
  const [selectedId, setSelectedId] = useState(props.initialProblemId);
  const [adding, setAdding] = useState<"common" | "personal" | null>(null);
  const [notice, setNotice] = useState("");
  const [date, setDate] = useState(props.initialDate);
  /** 방금 옮긴 날짜. 저장하는 동안에도 화면에 바로 보입니다. */
  const [plan, setPlan] = useState<DayPlan>({});
  const [moving, setMoving] = useState<{ kind: "swap" | "date"; problem: Problem } | null>(null);
  const [moved, setMoved] = useState<{
    text: string;
    undo: { dates: DayPlan; saved: Record<string, string | null> };
  } | null>(null);
  const panelRef = useRef<HTMLElement>(null);

  // 좁은 화면에서는 입력 칸이 목록 아래에 있어서, 고르면 그 자리로 옮겨 줍니다.
  function revealPanel() {
    if (window.matchMedia("(min-width: 64rem)").matches) return;
    requestAnimationFrame(() => panelRef.current?.scrollIntoView({ block: "start" }));
  }

  const problems = useMemo(
    () =>
      mergeById(props.problems, addedProblems).map((problem) =>
        plan[problem.id] ? { ...problem, date: plan[problem.id] } : problem,
      ),
    [props.problems, addedProblems, plan],
  );
  const records = useMemo(
    () => mergeById(props.records, addedRecords),
    [props.records, addedRecords],
  );
  const myRecords = new Map(
    records.filter((r) => r.memberId === myId).map((r) => [r.problemId, r]),
  );

  const dates = useMemo(() => (period ? datesOf(period) : []), [period]);
  const isCurrent = dates.includes(today);
  /** 그날 풀 공통 문제와, 그날 내가 추가한 문제 */
  const problemsOn = (day: string) =>
    problems.filter((item) => item.date === day && (item.isCommon || item.createdBy === myId));
  const listed = problemsOn(date).sort((a, b) => Number(b.isCommon) - Number(a.isCommon));
  const todayCommon = problems.filter((item) => item.isCommon && item.date === today);
  const remaining = todayCommon.filter((problem) => !myRecords.has(problem.id)).length;
  const selected =
    listed.find((problem) => problem.id === selectedId) ??
    listed.find((problem) => !myRecords.has(problem.id)) ??
    listed[0];

  const tomorrow = addDays(today, 1);
  /** 이번 주기에서 문제를 옮길 수 있는 날 */
  const openDates = dates.filter((day) => day >= today && day !== date);

  /** 문제의 날짜를 바꾸고 저장합니다. 저장하지 못하면 원래 날로 되돌립니다. */
  async function move(changes: DayPlan, saved: Record<string, string | null> = changes) {
    const before = Object.fromEntries(Object.keys(changes).map((id) => [id, dateOf(id)]));
    setPlan((prev) => ({ ...prev, ...changes }));
    const error = await saveDates(studyId, saved);
    if (error) {
      setPlan((prev) => ({ ...prev, ...before }));
      setMoved(null);
      setNotice(error);
    }
    router.refresh();
  }

  const dateOf = (id: string) => problems.find((item) => item.id === id)!.date;

  function moveWithUndo(changes: DayPlan, text: string) {
    const ids = Object.keys(changes);
    // 전에 옮긴 적이 없는 문제는 저장한 날짜를 지워서 되돌립니다.
    const undo = {
      dates: Object.fromEntries(ids.map((id) => [id, dateOf(id)])),
      saved: Object.fromEntries(ids.map((id) => [id, plan[id] ?? props.plan[id] ?? null])),
    };
    setMoving(null);
    setNotice("");
    setMoved({ text, undo });
    void move(changes);
  }

  function actionsOf(problem: Problem): ProblemAction[] {
    if (!problem.isCommon || myRecords.has(problem.id) || openDates.length === 0) return [];
    const { id, title } = problem;
    const actions: ProblemAction[] = [];
    // 지난 날의 문제와 맞바꾸면 다른 문제가 지난 날로 가므로, 오늘부터만 바꿀 수 있습니다.
    if (problem.date >= today) {
      actions.push({
        label: "다른 문제로 바꾸기",
        path: "M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4",
        onPick: () => setMoving({ kind: "swap", problem }),
      });
    }
    actions.push({
      label: "날짜 고르기",
      path: "M4.5 6.5h15v13h-15zM4.5 11h15M8.5 4v4M15.5 4v4",
      onPick: () => setMoving({ kind: "date", problem }),
    });
    if (openDates.includes(tomorrow)) {
      actions.unshift({
        label: "내일로 미루기",
        path: "M4 12h16M14 6l6 6-6 6",
        onPick: () => moveWithUndo({ [id]: tomorrow }, `${title}${object(title)} 내일로 미뤘어요`),
      });
    }
    return actions;
  }
  const selectedRecord = selected && myRecords.get(selected.id);

  function openForm(kind: "common" | "personal") {
    setAdding(kind);
    setNotice("");
    revealPanel();
  }

  function saveProblem(problem: Problem) {
    setAdding(null);
    setAddedProblems((prev) => [...prev.filter(({ id }) => id !== problem.id), problem]);
    revealPanel();
    if (problem.dueDate && periods[0] && problem.dueDate > periods[0].endDate) {
      setNotice(`${periods[1].name} 공통 문제로 등록했어요. ${periods[1].name}가 되면 보여요.`);
      return router.refresh();
    }
    setSelectedId(problem.id);
    setDate(problem.date);
    router.refresh();
  }

  function saveRecord(record: StudyRecord) {
    setAddedRecords((prev) => [...prev, record]);
    setSelectedId(record.problemId);
    revealPanel();
    router.refresh();
  }

  function pickDate(day: string) {
    setDate(day);
    setAdding(null);
    setSelectedId(undefined);
  }

  return (
    <div className="workspace">
      <div className="workspace-side workspace-flat">
        <h1 className="order-1 title-line text-title">
          {renderTitle(todayCommon.length, remaining)}
        </h1>
        <div className="order-3 workspace-list">
          <h2 className="mb-3 text-heading">
            {dates.length > 0 ? `${weekdayOf(date)}요일` : date === today ? "오늘" : dayLabel(date)}{" "}
            문제 {listed.length}개
          </h2>
          {listed.length === 0 && (
            <p className="text-caption text-muted">
              {isAdmin ? "이날 풀 문제를 등록해 주세요." : "이날은 아직 풀 문제가 없어요."}
            </p>
          )}
          <ul className="grid gap-3">
            {listed.map((problem) => (
              <ProblemCard
                key={problem.id}
                problem={problem}
                isDone={myRecords.has(problem.id)}
                isSelected={!adding && problem.id === selected?.id}
                solvers={[
                  ...new Set(
                    records
                      .filter(
                        ({ problemId, memberId }) => problemId === problem.id && solvers[memberId],
                      )
                      .map(({ memberId }) => solvers[memberId]),
                  ),
                ]}
                actions={actionsOf(problem)}
                onSelect={() => {
                  setSelectedId(problem.id);
                  setAdding(null);
                  revealPanel();
                }}
              />
            ))}
          </ul>
          {notice && (
            <p role="status" className="mt-4 text-caption">
              {notice}
            </p>
          )}
          <div className="mt-3 flex gap-3">
            {isAdmin && (
              <Button onClick={() => openForm("common")} className={ADD_BUTTON}>
                <PlusIcon />
                공통 문제 등록
              </Button>
            )}
            <Button onClick={() => openForm("personal")} className={ADD_BUTTON}>
              <PlusIcon />
              개인 문제 추가
            </Button>
          </div>
        </div>
      </div>

      <div className="workspace-below workspace-flat">
        {dates.length > 0 && (
          <div className="order-2 mb-5 min-w-0">
            <DayStrip
              title={isCurrent ? "이번 주기" : period?.name}
              dates={dates}
              today={today}
              selected={date}
              countOf={(day) => {
                const items = problemsOn(day);
                return {
                  total: items.length,
                  done: items.filter(({ id }) => myRecords.has(id)).length,
                };
              }}
              onSelect={pickDate}
            />
          </div>
        )}
        <section
          ref={panelRef}
          aria-label={adding ? "문제 추가" : "풀이 기록"}
          className="workspace-sheet order-4 scroll-mt-4 rounded-card surface p-6 shadow-float sm:p-8"
        >
          {adding === "common" ? (
            <CommonProblemForm
              studyId={studyId}
              periods={periods}
              registered={problems}
              onSaved={saveProblem}
              onCancel={() => setAdding(null)}
            />
          ) : adding === "personal" ? (
            <ProblemForm
              studyId={studyId}
              registered={problems}
              onSaved={saveProblem}
              onCancel={() => setAdding(null)}
            />
          ) : !selected ? (
            <p className="py-16 text-center text-muted">
              이날 기록할 문제가 없어요.
              <br />
              다른 날을 고르거나 문제를 추가해 보세요.
            </p>
          ) : selectedRecord ? (
            <RecordSummary
              key={selected.id}
              studyId={studyId}
              problem={selected}
              record={selectedRecord}
              settings={settings}
              isNew={addedRecords.some((record) => record.id === selectedRecord.id)}
            />
          ) : (
            <RecordForm
              key={selected.id}
              studyId={studyId}
              problem={selected}
              settings={settings}
              onSaved={saveRecord}
            />
          )}
        </section>
      </div>

      {moving?.kind === "swap" && (
        <SwapDialog
          problem={moving.problem}
          candidates={problems.filter(
            (item) => item.isCommon && openDates.includes(item.date) && !myRecords.has(item.id),
          )}
          onPick={(other) =>
            moveWithUndo(
              { [moving.problem.id]: other.date, [other.id]: moving.problem.date },
              `${other.title}${object(other.title)} 이날 풀기로 바꿨어요`,
            )
          }
          onClose={() => setMoving(null)}
        />
      )}
      {moving?.kind === "date" && (
        <DateDialog
          problem={moving.problem}
          dates={openDates}
          totalOf={(day) => problemsOn(day).length}
          onPick={(day) =>
            moveWithUndo(
              { [moving.problem.id]: day },
              `${moving.problem.title}${object(moving.problem.title)} ${dayLabel(day)}로 옮겼어요`,
            )
          }
          onClose={() => setMoving(null)}
        />
      )}
      {moved && (
        <MoveToast
          text={moved.text}
          onUndo={() => {
            setMoved(null);
            void move(moved.undo.dates, moved.undo.saved);
          }}
          onClose={() => setMoved(null)}
        />
      )}
    </div>
  );
}

function renderTitle(commonCount: number, remaining: number): ReactNode {
  if (commonCount === 0) {
    return (
      <>
        오늘의 문제를 <br className="title-break" />
        <b>기다리고</b> 있어요
      </>
    );
  }
  if (remaining === 0) {
    return (
      <>
        오늘 문제를 <br className="title-break" />
        <b>모두</b> 기록했어요
      </>
    );
  }
  return (
    <>
      오늘 <b>{remaining}문제</b> 더, <br className="title-break" />
      꽃이 피어요
    </>
  );
}
