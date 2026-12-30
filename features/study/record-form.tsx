"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, TextArea } from "@/components/ui/field";
import type { Problem, StudyRecord } from "@/types/study";
import type { RecordSettings } from "./grove";
import { GroveView } from "./grove-view";
import { Icon, type ProblemAction } from "./problem-menu";
import { postJson } from "./post-json";
import { LevelPicker } from "./level-picker";
import type { StudyLevel } from "./study-level";

// 넓은 화면에서는 이름이 입력칸 위에, 좁은 화면에서는 왼쪽에 놓입니다.
const FIELD_ROW =
  "@max-xl:grid-cols-[5.5rem_minmax(0,1fr)] @max-xl:break-keep @max-xl:items-center [&>span]:@max-xl:col-start-2";

type RecordFormProps = {
  studyId: string;
  problem: Problem;
  settings: RecordSettings;
  /** 풀지 않고 옮기는 동작들. 옮길 수 없는 문제면 비어 있습니다. */
  actions?: ProblemAction[];
  /** 전에 푼 문제를 다시 푸는 기록 */
  isRetry?: boolean;
  onSaved: (record: StudyRecord) => void;
};

export function RecordForm(props: RecordFormProps) {
  const { studyId, problem, settings, actions = [], isRetry = false, onSaved } = props;
  const { today, earliest, retryAfterDays, map, solvedCount } = settings;
  const [level, setLevel] = useState<StudyLevel | null>(null);
  /** 이해한 정도를 고른 횟수. 바꿀 때마다 미리보기의 숲이 튕깁니다. */
  const [picks, setPicks] = useState(0);
  const [solvedDate, setSolvedDate] = useState(today);
  const [codePath, setCodePath] = useState("");
  const [solutionUrl, setSolutionUrl] = useState("");
  const [proof, setProof] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const isThisMonth = (solvedDate || today).slice(0, 7) === today.slice(0, 7);

  function pickLevel(next: StudyLevel) {
    setLevel(next);
    setPicks((prev) => prev + 1);
    setError("");
  }

  const mainAction = actions.find(({ isMain }) => isMain);
  const otherActions = actions.filter(({ isMain }) => !isMain);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    if (!level) return setError("얼마나 이해했는지 하나를 선택해 주세요.");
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
      <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-2">
        <div className="min-w-0">
          <p className="text-caption text-muted">{isRetry ? "다시 풀기 기록" : "풀이 기록"}</p>
          <h2 className="mt-1 text-heading break-words">{problem.title}</h2>
        </div>
        {otherActions.length > 0 && (
          <div className="-mx-2 flex flex-wrap">
            {otherActions.map(({ label, path, onPick }) => (
              <button
                key={label}
                type="button"
                onClick={onPick}
                className="flex min-h-11 items-center gap-1.5 rounded-button px-2 text-caption font-bold hover:bg-soft"
              >
                <Icon path={path} />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 @xl:grid-cols-2 @xl:gap-6">
        <div className="grid content-start gap-5">
          <LevelPicker level={level} retryAfterDays={retryAfterDays} onChange={pickLevel} />
          {level !== null && (
            <GroveView
              map={map}
              isGrown
              nudge={picks}
              tag="미리 보기"
              count={isThisMonth ? { from: solvedCount, to: solvedCount + 1 } : undefined}
              text={
                isThisMonth
                  ? `기록하면 이번 달 ${solvedCount + 1}문제가 돼요`
                  : "기록하면 숲이 자라요"
              }
              className="aspect-[4/3]"
            />
          )}
        </div>
        <div className="grid content-start gap-5 @xl:border-l-2 @xl:border-line @xl:pl-6">
          <Field
            label="푼 날"
            hint="비워 두면 오늘 날짜로 저장돼요. 이번 주기 안의 날짜만 선택할 수 있어요."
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
              placeholder="설명이나 URL을 입력해 주세요"
              className="font-normal"
            />
          </Field>
        </div>
      </div>

      <div>
        {error && (
          <p role="alert" className="mb-4 text-caption text-danger">
            {error}
          </p>
        )}
        <div
          className={mainAction ? "grid grid-cols-[auto_1fr] gap-3 sm:grid-cols-[1fr_2fr]" : "grid"}
        >
          {mainAction && (
            <Button
              variant="secondary"
              onClick={mainAction.onPick}
              disabled={isSaving}
              className="px-4 whitespace-nowrap"
            >
              {mainAction.label}
            </Button>
          )}
          <Button type="submit" variant="wide" disabled={isSaving}>
            {isSaving ? "저장하는 중" : "기록 남기기"}
          </Button>
        </div>
      </div>
    </form>
  );
}
