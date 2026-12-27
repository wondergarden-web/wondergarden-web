"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/plus-icon";
import type { Problem, StudyRecord } from "@/types/study";
import { CommonProblemForm } from "./common-problem-form";
import type { RecordSettings } from "./grove";
import type { PeriodRange } from "./period";
import { ProblemCard } from "./problem-card";
import { ProblemForm } from "./problem-form";
import { RecordForm } from "./record-form";
import { RecordSummary } from "./record-summary";

const ADD_BUTTON = "flex flex-1 items-center justify-center gap-1.5 px-3";

type TodayProblemsProps = {
  studyId: string;
  myId: string;
  isAdmin: boolean;
  today: string;
  /** 이번 주기와 다음 주기 */
  periods: PeriodRange[];
  settings: RecordSettings;
  /** 멤버 id → 이름 */
  names: Record<string, string>;
  /** 오늘의 공통 문제와 내가 오늘 추가한 문제 */
  problems: Problem[];
  /** 스터디에 등록된 모든 문제 */
  registered: Problem[];
  records: StudyRecord[];
  initialProblemId?: string;
};

// 저장 직후 서버 데이터가 아직 갱신되지 않았어도 방금 저장한 것이 보이도록 합칩니다.
function mergeById<T extends { id: string }>(saved: T[], added: T[]) {
  const ids = new Set(saved.map((item) => item.id));
  return [...saved, ...added.filter((item) => !ids.has(item.id))];
}

export function TodayProblems(props: TodayProblemsProps) {
  const { studyId, myId, isAdmin, today, periods, settings, names } = props;
  const router = useRouter();
  const [addedProblems, setAddedProblems] = useState<Problem[]>([]);
  const [addedRecords, setAddedRecords] = useState<StudyRecord[]>([]);
  const [selectedId, setSelectedId] = useState(props.initialProblemId);
  const [adding, setAdding] = useState<"common" | "personal" | null>(null);
  const [notice, setNotice] = useState("");
  const panelRef = useRef<HTMLElement>(null);

  // 좁은 화면에서는 입력 칸이 목록 아래에 있어서, 고르면 그 자리로 옮겨 줍니다.
  function revealPanel() {
    if (window.matchMedia("(min-width: 64rem)").matches) return;
    requestAnimationFrame(() => panelRef.current?.scrollIntoView({ block: "start" }));
  }

  const problems = useMemo(
    () => mergeById(props.problems, addedProblems),
    [props.problems, addedProblems],
  );
  const registered = useMemo(
    () => mergeById(props.registered, addedProblems),
    [props.registered, addedProblems],
  );
  const records = useMemo(
    () => mergeById(props.records, addedRecords),
    [props.records, addedRecords],
  );
  const myRecords = new Map(
    records.filter((r) => r.memberId === myId).map((r) => [r.problemId, r]),
  );

  // 다음 주기에 풀 문제는 등록해도 아직 목록에 넣지 않습니다.
  const common = problems.filter(
    ({ isCommon, dueDate }) =>
      isCommon && (!dueDate || !periods[0] || dueDate <= periods[0].endDate),
  );
  const personal = problems.filter((problem) => !problem.isCommon);
  const remaining = common.filter((problem) => !myRecords.has(problem.id)).length;
  const selected =
    problems.find((problem) => problem.id === selectedId) ??
    [...common, ...personal].find((problem) => !myRecords.has(problem.id)) ??
    common[0] ??
    personal[0];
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
    // 서버가 날짜를 UTC로 저장해서, 한국 시간 오전 9시 전에 등록하면 어제 문제가 됩니다.
    setNotice(
      problem.date === today || problem.dueDate || registered.includes(problem)
        ? ""
        : "오전 9시 전에 등록해서 어제 날짜로 저장됐어요. 새로고침하면 이 목록에서 사라질 수 있어요.",
    );
    router.refresh();
  }

  function saveRecord(record: StudyRecord) {
    setAddedRecords((prev) => [...prev, record]);
    setSelectedId(record.problemId);
    revealPanel();
    router.refresh();
  }

  const renderCards = (items: Problem[]) => (
    <ul className="grid gap-3">
      {items.map((problem) => (
        <ProblemCard
          key={problem.id}
          problem={problem}
          isDone={myRecords.has(problem.id)}
          isSelected={!adding && problem.id === selected?.id}
          solvers={[
            ...new Set(
              records
                .filter((record) => record.problemId === problem.id && names[record.memberId])
                .map((record) => names[record.memberId]),
            ),
          ]}
          onSelect={() => {
            setSelectedId(problem.id);
            setAdding(null);
            revealPanel();
          }}
        />
      ))}
    </ul>
  );

  return (
    <div className="workspace">
      <div className="workspace-side">
        <h1 className="text-title">{renderTitle(common.length, remaining)}</h1>

        <section className="mt-8">
          <h2 className="mb-3 text-heading">공통 문제</h2>
          {common.length > 0 ? (
            renderCards(common)
          ) : (
            <p className="text-caption text-muted">
              {isAdmin
                ? "함께 풀 문제를 등록해 주세요."
                : "방장이 아직 공통 문제를 등록하지 않았어요."}
            </p>
          )}
        </section>

        {personal.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-heading">내가 추가한 문제</h2>
            {renderCards(personal)}
          </section>
        )}

        {notice && (
          <p role="status" className="mt-4 text-caption">
            {notice}
          </p>
        )}
        <div className="mt-4 flex gap-3">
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

      <section
        ref={panelRef}
        aria-label={adding ? "문제 추가" : "풀이 기록"}
        className="workspace-sheet scroll-mt-4 rounded-card surface p-6 shadow-float sm:p-8"
      >
        {adding === "common" ? (
          <CommonProblemForm
            studyId={studyId}
            periods={periods}
            registered={registered}
            onSaved={saveProblem}
            onCancel={() => setAdding(null)}
          />
        ) : adding === "personal" ? (
          <ProblemForm
            studyId={studyId}
            registered={registered}
            onSaved={saveProblem}
            onCancel={() => setAdding(null)}
          />
        ) : !selected ? (
          <p className="py-16 text-center text-muted">
            기록할 문제가 아직 없어요.
            <br />
            풀고 싶은 문제를 추가해 보세요.
          </p>
        ) : selectedRecord ? (
          <RecordSummary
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
  );
}

function renderTitle(commonCount: number, remaining: number): ReactNode {
  if (commonCount === 0) {
    return (
      <>
        오늘의 문제를
        <br />
        <b>기다리고</b> 있어요
      </>
    );
  }
  if (remaining === 0) {
    return (
      <>
        오늘 문제를
        <br />
        <b>모두</b> 기록했어요
      </>
    );
  }
  return (
    <>
      오늘 <b>{remaining}문제</b> 더,
      <br />
      꽃이 피어요
    </>
  );
}
