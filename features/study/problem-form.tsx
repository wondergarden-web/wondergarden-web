"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import type { Problem } from "@/types/study";
import { toWebUrl } from "./url";
import { DIFFICULTIES } from "@/lib/problems/difficulty";
import { createProblem } from "./api/problem-api";
import { useDraftState } from "./use-draft-state";

const ALGORITHM_TYPES = [
  "구현",
  "문자열",
  "정렬",
  "그리디",
  "DP",
  "BFS",
  "DFS",
  "그래프",
  "이분 탐색",
  "투 포인터",
  "백트래킹",
  "수학",
];
const DIFFICULTY_GUIDE = [
  ["Lv.0 ~ Lv.1", "브론즈 ~ 실버 하", "Easy", "입문·구현·기초 자료구조"],
  ["Lv.2", "실버 상 ~ 골드 하", "Easy ~ Medium", "BFS/DFS, DP 기초, 시뮬레이션"],
  ["Lv.3", "골드 중 ~ 골드 상", "Medium", "그래프·DP 응용, 국내 코테 주력 구간"],
  ["Lv.4", "플래티넘 하 ~ 중", "Medium ~ Hard", "까다로운 최적화·고난도 알고리즘"],
  ["Lv.5", "플래티넘 상 ~ 다이아 이상", "Hard", "대회급·극상위 난이도"],
] as const;

type ProblemFormProps = {
  studyId: string;
  /** 공통 문제는 관리자만 등록합니다. */
  canAddCommon: boolean;
  defaultCommon: boolean;
  onSaved: (problem: Problem) => void;
  onCancel: () => void;
};

export function ProblemForm({
  studyId,
  canAddCommon,
  defaultCommon,
  onSaved,
  onCancel,
}: ProblemFormProps) {
  const [draft, setDraft, clearDraft, restored] = useDraftState(
    `wg-draft:problem:${studyId}:${canAddCommon ? "admin" : "member"}`,
    {
      title: "",
      url: "",
      types: [] as string[],
      platform: "PROGRAMMERS" as const,
      difficulty: DIFFICULTIES.PROGRAMMERS[0],
      isCommon: canAddCommon && defaultCommon,
    },
  );
  const [showDifficultyGuide, setShowDifficultyGuide] = useState(false);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function toggleType(type: string) {
    setDraft((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((item) => item !== type)
        : [...prev.types, type],
    }));
  }

  function updateDraft<K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function resetDraft() {
    clearDraft();
    setError("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    const link = toWebUrl(draft.url);
    if (!draft.title.trim()) return setError("문제 이름을 입력해 주세요.");
    if (!link) return setError("문제 링크는 http:// 또는 https://로 시작해야 해요.");
    setError("");
    setIsSaving(true);
    try {
      const problem = await createProblem(studyId, {
        title: draft.title.trim(),
        url: link,
        algorithmTypes: draft.types,
        platform: draft.platform,
        difficulty: draft.difficulty,
        isCommon: canAddCommon && draft.isCommon,
      });
      resetDraft();
      onSaved(problem);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "저장하지 못했어요.");
    } finally {
      setIsSaving(false);
    }
  }

  const difficultyLabel = (value: string) => value.replace("_", " ").replace("LV ", "Lv.");

  return (
    <form onSubmit={submit} className="grid gap-6">
      <div>
        <h2 className="text-heading">문제 추가</h2>
        {restored && (draft.title || draft.url) && (
          <p role="status" className="mt-1 text-caption text-muted">
            작성 중이던 내용을 복원했어요.
          </p>
        )}
      </div>
      <label className="text-caption font-bold">
        문제 이름
        <Input
          required
          value={draft.title}
          onChange={(event) => updateDraft("title", event.target.value)}
          className="mt-2 font-normal"
        />
      </label>
      <label className="text-caption font-bold">
        문제 링크
        <Input
          required
          type="url"
          value={draft.url}
          onChange={(event) => updateDraft("url", event.target.value)}
          placeholder="https://"
          className="mt-2 font-normal"
        />
        <span className="mt-2 block font-normal text-muted">
          같은 링크의 문제는 한 번만 등록할 수 있어요.
        </span>
      </label>

      <fieldset>
        <legend className="text-caption font-bold">알고리즘 유형 (선택)</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {ALGORITHM_TYPES.map((type) => (
            <label
              key={type}
              className="flex min-h-10 cursor-pointer items-center rounded-full border-(length:--outline-width) border-outline px-4 text-caption transition-colors hover:bg-soft has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-checked:hover:bg-primary-hover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="checkbox"
                checked={draft.types.includes(type)}
                onChange={() => toggleType(type)}
                className="sr-only"
              />
              {type}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-3">
        <div className="flex items-center gap-2 text-caption font-bold">
          문제 난이도
          <button
            type="button"
            className="text-primary underline"
            onClick={() => setShowDifficultyGuide((open) => !open)}
          >
            난이도 기준이 뭔가요?
          </button>
        </div>
        {showDifficultyGuide && (
          <div role="dialog" className="rounded-control border-(length:--outline-width) border-outline bg-soft p-3 text-caption">
            <div className="grid grid-cols-[auto_auto_auto_1fr] gap-x-3 gap-y-2">
              <span className="font-bold">프로그래머스</span><span className="font-bold">백준 (solved.ac)</span><span className="font-bold">리트코드</span><span className="font-bold">체감 포지션</span>
              {DIFFICULTY_GUIDE.map((row) => row.map((cell, index) => <span key={`${row[0]}-${index}`}>{cell}</span>))}
            </div>
          </div>
        )}
        <select value={draft.platform} onChange={(event) => { const next = event.target.value as typeof draft.platform; updateDraft("platform", next); updateDraft("difficulty", DIFFICULTIES[next][0]); }} className="min-h-11 rounded-control border-(length:--outline-width) border-outline bg-surface px-3 text-caption">
          <option value="PROGRAMMERS">프로그래머스</option>
          <option value="BAEKJOON">백준 (solved.ac)</option>
          <option value="LEETCODE">리트코드</option>
        </select>
        <select required value={draft.difficulty} onChange={(event) => updateDraft("difficulty", event.target.value)} className="min-h-11 rounded-control border-(length:--outline-width) border-outline bg-surface px-3 text-caption">
          {DIFFICULTIES[draft.platform].map((value) => <option key={value} value={value}>{difficultyLabel(value)}</option>)}
        </select>
      </div>

      {canAddCommon && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={draft.isCommon}
            onChange={(event) => updateDraft("isCommon", event.target.checked)}
            className="size-5 accent-primary"
          />
          <span>
            오늘의 공통 문제로 등록
            <span className="block text-caption text-muted">모든 스터디원에게 보여요.</span>
          </span>
        </label>
      )}

      {error && (
        <p role="alert" className="text-caption text-danger">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <Button variant="secondary" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" disabled={isSaving} className="flex-1">
          {isSaving ? "저장하는 중" : "문제 추가하기"}
        </Button>
      </div>
    </form>
  );
}
