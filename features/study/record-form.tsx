"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import type { Problem, StudyRecord } from "@/types/study";
import { postJson } from "./post-json";
import { STUDY_LEVELS, type StudyLevel } from "./study-level";
import { useDraftState } from "./use-draft-state";

type RecordFormProps = {
  studyId: string;
  problem: Problem;
  /** 전에 푼 문제를 다시 푸는 기록 */
  isRetry?: boolean;
  onSaved: (record: StudyRecord) => void;
};

export function RecordForm({ studyId, problem, isRetry = false, onSaved }: RecordFormProps) {
  const [draft, setDraft, clearDraft, restored] = useDraftState(
    `wg-draft:record:${studyId}:${problem.id}:${isRetry ? "retry" : "today"}`,
    { level: null as StudyLevel | null, codePath: "", solutionUrl: "" },
  );
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    if (!draft.level) return setError("얼마나 이해했는지 하나를 골라 주세요.");
    setError("");
    setIsSaving(true);
    const result = await postJson<StudyRecord>(`/api/studies/${studyId}/records`, {
      problemId: problem.id,
      studyLevel: draft.level,
      isRetry,
      codePath: draft.codePath.trim() || undefined,
      solutionUrl: draft.solutionUrl.trim() || undefined,
    });
    setIsSaving(false);
    if (result.error !== null) return setError(result.error);
    clearDraft();
    onSaved(result.data);
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      <div>
        <p className="text-caption text-muted">{isRetry ? "다시 풀기 기록" : "풀이 기록"}</p>
        <h2 className="mt-1 text-heading break-words">{problem.title}</h2>
        {restored && (draft.level || draft.codePath || draft.solutionUrl) && (
          <p role="status" className="mt-1 text-caption text-muted">
            작성 중이던 내용을 복원했어요.
          </p>
        )}
      </div>

      <fieldset>
        <legend className="font-bold">얼마나 이해했나요?</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {STUDY_LEVELS.map((option) => (
            <label
              key={option.value}
              className="cursor-pointer rounded-control border-(length:--outline-width) choice border-outline surface px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground"
            >
              <input
                type="radio"
                name="studyLevel"
                value={option.value}
                checked={draft.level === option.value}
                onChange={() => setDraft((prev) => ({ ...prev, level: option.value }))}
                className="sr-only"
              />
              <span className="block font-bold">{option.label}</span>
              <span className="mt-1 block text-caption text-muted">{option.effect}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="text-caption font-bold">
        풀이 코드 (선택)
        <Input
          value={draft.codePath}
          onChange={(event) => setDraft((prev) => ({ ...prev, codePath: event.target.value }))}
          placeholder="GitHub 링크 또는 solutions/dp/lis.py"
          className="mt-2 font-normal"
        />
      </label>
      <label className="text-caption font-bold">
        정리 글 링크 (선택)
        <Input
          type="url"
          value={draft.solutionUrl}
          onChange={(event) => setDraft((prev) => ({ ...prev, solutionUrl: event.target.value }))}
          placeholder="https://"
          className="mt-2 font-normal"
        />
      </label>

      <div>
        <p className="mb-4 text-caption text-muted">
          기록 시간은 자동으로 저장돼요. 정답이 아니어도 기록하면 인증됩니다.
        </p>
        {error && (
          <p role="alert" className="mb-4 text-caption text-danger">
            {error}
          </p>
        )}
        <Button type="submit" disabled={isSaving} className="w-full">
          {isSaving ? "저장하는 중" : "기록 남기기"}
        </Button>
      </div>
    </form>
  );
}
