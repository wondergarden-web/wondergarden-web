"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import type { Problem } from "@/types/study";
import { ALGORITHM_LABELS } from "./algorithm-type";
import { dayLabel } from "./date";
import { countCommon, type PeriodRange } from "./period";
import { postJson } from "./post-json";
import { checkProblem, EMPTY_PROBLEM, ProblemFields, toProblemRequest } from "./problem-fields";
import { normalizeUrl } from "./url";

type CommonProblemFormProps = {
  studyId: string;
  /** 이번 주기와 다음 주기 */
  periods: PeriodRange[];
  registered: Problem[];
  onSaved: (problem: Problem) => void;
  onCancel: () => void;
};

/** 방장이 공통 문제를 등록합니다. 입력한 내용을 한 번 확인한 뒤에 저장합니다. */
export function CommonProblemForm(props: CommonProblemFormProps) {
  const { studyId, periods, registered, onSaved, onCancel } = props;
  const [draft, setDraft] = useState(EMPTY_PROBLEM);
  const [period, setPeriod] = useState<PeriodRange | undefined>(periods[0]);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function check(event: FormEvent) {
    event.preventDefault();
    const url = normalizeUrl(draft.url);
    const same = registered.find((problem) => problem.normalizedUrl === url);
    const invalid = checkProblem(draft) ?? (same && `이미 등록된 문제예요: ${same.title}`);
    setError(invalid ?? "");
    setIsChecking(!invalid);
  }

  async function save() {
    if (!period) return;
    setError("");
    setIsSaving(true);
    const result = await postJson<Problem>(`/api/studies/${studyId}/problems`, {
      ...toProblemRequest(draft),
      isCommon: true,
      dueDate: period.endDate,
    });
    setIsSaving(false);
    if (result.error !== null) return setError(result.error);
    onSaved(result.data);
  }

  if (!period) {
    return <p className="py-16 text-center text-muted">스터디 기간이 종료되어 등록할 수 없어요.</p>;
  }

  const alert = error && (
    <p role="alert" className="text-caption text-danger">
      {error}
    </p>
  );

  if (isChecking) {
    const count = countCommon(registered, period) + 1;
    return (
      <div className="grid gap-6">
        <h2 className="text-heading">이대로 등록할까요?</h2>
        <dl className="grid divide-y-2 divide-line border-y-2 border-line">
          <Row label="목표일">
            {dayLabel(period.endDate)}까지 ({period.name})
          </Row>
          <Row label="문제 이름">{draft.title}</Row>
          <Row label="문제 링크">{normalizeUrl(draft.url)}</Row>
          <Row label="알고리즘 유형">
            {draft.algorithmTypes.map((type) => ALGORITHM_LABELS[type]).join(", ") ||
              "선택하지 않음"}
          </Row>
          <Row label="문제 난이도">{draft.level ?? "선택하지 않음"}</Row>
        </dl>
        <CommonCount name={period.name} count={count} goal={period.commonCount} />
        {alert}
        <div className="grid grid-cols-[1fr_2fr] gap-3">
          <Button variant="secondary" onClick={() => setIsChecking(false)}>
            수정하기
          </Button>
          <Button variant="wide" onClick={save} disabled={isSaving || count > period.commonCount}>
            {isSaving ? "저장하는 중" : "등록하기"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={check} className="grid gap-6">
      <h2 className="text-heading">공통 문제 등록</h2>
      <fieldset>
        <legend className="text-caption font-bold">언제까지 풀까요?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {periods.map((item) => (
            <Chip
              key={item.endDate}
              type="radio"
              name="period"
              checked={item.endDate === period.endDate}
              onChange={() => setPeriod(item)}
            >
              {item.name}, {dayLabel(item.endDate)}까지
            </Chip>
          ))}
        </div>
      </fieldset>
      <ProblemFields value={draft} onChange={setDraft} />
      {alert}
      <div className="grid grid-cols-[1fr_2fr] gap-3">
        <Button variant="secondary" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" variant="wide">
          다음: 내용 확인하기
        </Button>
      </div>
    </form>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <dt className="text-caption text-muted">{label}</dt>
      <dd className="font-bold [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function CommonCount({ name, count, goal }: { name: string; count: number; goal: number }) {
  const isOver = count > goal;
  return (
    <div>
      <p className="font-bold">
        {isOver
          ? `${name} 공통 문제 ${goal}개를 모두 등록했어요`
          : `등록하면 ${name} 공통 문제 ${goal}개 중 ${count}개`}
      </p>
      <div aria-hidden className="mt-3 h-3 overflow-hidden rounded-full bg-soft">
        <div
          className="h-full rounded-full bg-progress"
          style={{ width: `${Math.min(1, count / Math.max(1, goal)) * 100}%` }}
        />
      </div>
      {isOver && (
        <p className="mt-3 text-caption text-danger">
          {name}에 정한 {goal}개를 이미 모두 등록했어요. 다른 주기를 선택하거나 방 설정에서 개수를
          늘려 주세요.
        </p>
      )}
    </div>
  );
}
