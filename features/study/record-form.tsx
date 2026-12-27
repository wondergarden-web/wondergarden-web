"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, TextArea } from "@/components/ui/field";
import type { Problem, StudyRecord } from "@/types/study";
import { growthOf, type RecordSettings } from "./grove";
import { GroveView } from "./grove-view";
import { postJson } from "./post-json";
import { LevelMark } from "./level-mark";
import { levelEffect, STUDY_LEVELS, type StudyLevel } from "./study-level";

// 넓은 화면에서는 이름이 입력칸 위에, 좁은 화면에서는 왼쪽에 놓입니다.
const FIELD_ROW =
  "@max-xl:grid-cols-[5.5rem_minmax(0,1fr)] @max-xl:break-keep @max-xl:items-center [&>span]:@max-xl:col-start-2";

type RecordFormProps = {
  studyId: string;
  problem: Problem;
  settings: RecordSettings;
  /** 전에 푼 문제를 다시 푸는 기록 */
  isRetry?: boolean;
  onSaved: (record: StudyRecord) => void;
};

export function RecordForm(props: RecordFormProps) {
  const { studyId, problem, settings, isRetry = false, onSaved } = props;
  const { today, earliest, retryAfterDays, color } = settings;
  const [level, setLevel] = useState<StudyLevel | null>(null);
  const [solvedDate, setSolvedDate] = useState(today);
  const [codePath, setCodePath] = useState("");
  const [solutionUrl, setSolutionUrl] = useState("");
  const [proof, setProof] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const growth = level ? growthOf(problem, level, isRetry) : 0;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    if (!level) return setError("얼마나 이해했는지 하나를 골라 주세요.");
    setError("");
    setIsSaving(true);
    const result = await postJson<StudyRecord>(`/api/studies/${studyId}/records`, {
      problemId: problem.id,
      studyLevel: level,
      isRetry,
      // 비워 두면 오늘 푼 것으로 저장합니다.
      solvedDate: solvedDate || today,
      codePath: codePath.trim() || undefined,
      solutionUrl: solutionUrl.trim() || undefined,
      proofMemo: proof.trim() || undefined,
    });
    setIsSaving(false);
    if (result.error !== null) return setError(result.error);
    onSaved(result.data);
  }

  return (
    <form onSubmit={submit} className="@container grid gap-6">
      <div>
        <p className="text-caption text-muted">{isRetry ? "다시 풀기 기록" : "풀이 기록"}</p>
        <h2 className="mt-1 text-heading break-words">{problem.title}</h2>
      </div>

      <div>
        <GroveView color={color} hasNew={growth > 0} isGrown={false} />
        <p aria-live="polite" className="mt-3 text-center font-bold">
          {level ? `기록하면 덤불 ${growth}개가 자라요` : "이해한 정도를 고르면 자랄 곳이 보여요"}
        </p>
      </div>

      <div className="grid gap-6 @xl:grid-cols-2 @xl:gap-6">
        <fieldset>
          <legend className="font-bold">얼마나 이해했나요?</legend>
          <div className="mt-3 grid gap-3 @md:grid-cols-2 @xl:grid-cols-1">
            {STUDY_LEVELS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-3 rounded-control border-(length:--outline-width) choice border-outline surface px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground"
              >
                <input
                  type="radio"
                  name="studyLevel"
                  value={option.value}
                  checked={level === option.value}
                  onChange={() => setLevel(option.value)}
                  className="sr-only"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold break-keep">{option.label}</span>
                  <span className="mt-1 block text-caption text-muted">
                    {levelEffect(option.value, retryAfterDays)}
                  </span>
                </span>
                <LevelMark level={option.value} />
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid content-start gap-5 @xl:border-l-2 @xl:border-line @xl:pl-6">
          <Field
            label="푼 날"
            hint="비워 두면 오늘로 저장돼요. 이번 주기 안의 날짜만 고를 수 있어요."
            className={FIELD_ROW}
          >
            <Input
              type="date"
              min={earliest}
              max={today}
              value={solvedDate}
              onChange={(event) => setSolvedDate(event.target.value)}
              className="font-normal"
            />
          </Field>
          <Field label="풀이 코드 (선택)" className={FIELD_ROW}>
            <Input
              value={codePath}
              onChange={(event) => setCodePath(event.target.value)}
              placeholder="GitHub 링크 또는 solutions/dp/lis.py"
              className="font-normal"
            />
          </Field>
          <Field label="정리 글 링크 (선택)" className={FIELD_ROW}>
            <Input
              type="url"
              value={solutionUrl}
              onChange={(event) => setSolutionUrl(event.target.value)}
              placeholder="https://"
              className="font-normal"
            />
          </Field>
          <Field label="증명 자료 (선택)" className={FIELD_ROW}>
            <TextArea
              rows={3}
              maxLength={1000}
              value={proof}
              onChange={(event) => setProof(event.target.value)}
              placeholder="설명을 적거나 URL을 넣어도 돼요"
              className="font-normal"
            />
          </Field>
        </div>
      </div>

      <div>
        <p className="mb-4 text-caption text-muted">정답이 아니어도 기록하면 인증됩니다.</p>
        {error && (
          <p role="alert" className="mb-4 text-caption text-danger">
            {error}
          </p>
        )}
        <Button type="submit" variant="wide" disabled={isSaving} className="w-full">
          {isSaving ? "저장하는 중" : "기록 남기기"}
        </Button>
      </div>
    </form>
  );
}
