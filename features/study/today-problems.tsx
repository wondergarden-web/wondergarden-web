"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { Problem, StudyRecord } from "@/types/study";
import { ProblemCard } from "./problem-card";
import { ProblemForm } from "./problem-form";
import { RecordForm } from "./record-form";
import { RecordSummary } from "./record-summary";

type TodayProblemsProps = {
  studyId: string;
  myId: string;
  isAdmin: boolean;
  today: string;
  dailyGoal: number;
  /** 멤버 id → 이름 */
  names: Record<string, string>;
  /** 오늘의 공통 문제와 내가 오늘 추가한 문제 */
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
  const { studyId, myId, isAdmin, today, dailyGoal, names } = props;
  const router = useRouter();
  const [addedProblems, setAddedProblems] = useState<Problem[]>([]);
  const [addedRecords, setAddedRecords] = useState<StudyRecord[]>([]);
  const [selectedId, setSelectedId] = useState(props.initialProblemId);
  const [isAdding, setIsAdding] = useState(false);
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
  const records = useMemo(
    () => mergeById(props.records, addedRecords),
    [props.records, addedRecords],
  );
  const myRecords = new Map(
    records.filter((r) => r.memberId === myId).map((r) => [r.problemId, r]),
  );

  const common = problems.filter((problem) => problem.isCommon);
  const personal = problems.filter((problem) => !problem.isCommon);
  const remaining = common.filter((problem) => !myRecords.has(problem.id)).length;
  const selected =
    problems.find((problem) => problem.id === selectedId) ??
    problems.find((problem) => !myRecords.has(problem.id)) ??
    problems[0];
  const selectedRecord = selected && myRecords.get(selected.id);

  function saveProblem(problem: Problem) {
    setIsAdding(false);
    setAddedProblems((prev) => [...prev, problem]);
    setSelectedId(problem.id);
    revealPanel();
    // 서버가 날짜를 UTC로 저장해서, 한국 시간 오전 9시 전에 등록하면 어제 문제가 됩니다.
    setNotice(
      problem.date === today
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
          isSelected={!isAdding && problem.id === selected?.id}
          solvers={[
            ...new Set(
              records
                .filter((record) => record.problemId === problem.id && names[record.memberId])
                .map((record) => names[record.memberId]),
            ),
          ]}
          onSelect={() => {
            setSelectedId(problem.id);
            setIsAdding(false);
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
          <h2 className="mb-3 text-heading">오늘의 공통 문제</h2>
          {common.length > 0 ? (
            renderCards(common)
          ) : (
            <p className="text-caption text-muted">
              {isAdmin
                ? `오늘 함께 풀 문제 ${dailyGoal}개를 등록해 주세요.`
                : "관리자가 아직 오늘의 문제를 등록하지 않았어요."}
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
          <p role="status" className="mt-4 text-caption text-danger">
            {notice}
          </p>
        )}
        <Button
          variant="secondary"
          onClick={() => {
            setIsAdding(true);
            revealPanel();
          }}
          className="mt-4 w-full"
        >
          {isAdmin ? "문제 추가" : "개인 문제 추가"}
        </Button>
      </div>

      <section
        ref={panelRef}
        aria-label={isAdding ? "문제 추가" : "풀이 기록"}
        className="workspace-sheet scroll-mt-4 rounded-card surface p-6 shadow-float sm:p-8"
      >
        {isAdding ? (
          <ProblemForm
            studyId={studyId}
            canAddCommon={isAdmin}
            defaultCommon={common.length < dailyGoal}
            onSaved={saveProblem}
            onCancel={() => setIsAdding(false)}
          />
        ) : !selected ? (
          <div className="grid justify-items-center gap-4 py-16 text-center text-muted">
            <p>
              기록할 문제가 아직 없어요.
              <br />
              풀고 싶은 문제를 추가해 보세요.
            </p>
            <Button
              variant="primary"
              onClick={() => {
                setIsAdding(true);
                revealPanel();
              }}
            >
              {isAdmin ? "공통 문제 추가" : "개인 문제 추가"}
            </Button>
          </div>
        ) : selectedRecord ? (
          <RecordSummary
            problem={selected}
            record={selectedRecord}
            isNew={addedRecords.some((record) => record.id === selectedRecord.id)}
          />
        ) : (
          <RecordForm key={selected.id} studyId={studyId} problem={selected} onSaved={saveRecord} />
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
