"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { SlideButton } from "@/components/ui/slide-button";
import type { Problem } from "@/types/study";
import { postJson } from "./post-json";
import { checkProblem, EMPTY_PROBLEM, ProblemFields } from "./problem-fields";
import { normalizeUrl } from "./url";

const MODES = [
  { id: "todo", label: "풀 문제" },
  { id: "solved", label: "이미 푼 문제" },
];

type ProblemFormProps = {
  studyId: string;
  /** 스터디에 이미 등록된 문제 */
  registered: Problem[];
  onSaved: (problem: Problem) => void;
  onCancel: () => void;
};

/** 개인 문제를 추가합니다. 이미 푼 문제는 저장한 뒤 풀이 기록으로 이어집니다. */
export function ProblemForm({ studyId, registered, onSaved, onCancel }: ProblemFormProps) {
  const [mode, setMode] = useState(0);
  const [draft, setDraft] = useState(EMPTY_PROBLEM);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const isSolved = mode === 1;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    const invalid = checkProblem(draft);
    if (invalid) return setError(invalid);

    const url = normalizeUrl(draft.url);
    const same = registered.find((problem) => problem.normalizedUrl === url);
    if (same && !isSolved) return setError(`이미 등록된 문제예요: ${same.title}`);
    // 다른 사람이 먼저 등록한 문제를 풀었으면 그 문제에 내 기록을 남깁니다.
    if (same) return onSaved(same);

    setError("");
    setIsSaving(true);
    const result = await postJson<Problem>(`/api/studies/${studyId}/problems`, {
      ...draft,
      title: draft.title.trim(),
      url,
      isCommon: false,
    });
    setIsSaving(false);
    if (result.error !== null) return setError(result.error);
    onSaved(result.data);
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      <h2 className="text-heading">문제 추가</h2>
      <div className="segment">
        <SlideButton
          name="problem-mode"
          items={MODES}
          index={mode}
          onPick={setMode}
          renderItem={(_, i, content) => (
            <button
              type="button"
              aria-pressed={i === mode}
              onClick={() => setMode(i)}
              className="slide-button-item"
            >
              {content}
            </button>
          )}
        />
      </div>
      <ProblemFields value={draft} onChange={setDraft} />
      {error && (
        <p role="alert" className="text-caption text-danger">
          {error}
        </p>
      )}
      <div className="grid grid-cols-[1fr_2fr] gap-3">
        <Button variant="secondary" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" variant="wide" disabled={isSaving}>
          {isSaving ? "저장하는 중" : isSolved ? "다음: 풀이 기록하기" : "문제 추가하기"}
        </Button>
      </div>
    </form>
  );
}
