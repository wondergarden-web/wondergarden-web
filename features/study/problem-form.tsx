"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import type { Problem } from "@/types/study";
import { postJson } from "./post-json";
import { toWebUrl } from "./url";
import { DIFFICULTIES } from "@/lib/problems/difficulty";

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
  "기타",
];
const ALGORITHM_TYPE_VALUES: Record<string, string> = { 구현: "IMPLEMENTATION", 문자열: "STRING", 정렬: "SORTING", 그리디: "GREEDY", DP: "DP", BFS: "BFS", DFS: "DFS", 그래프: "GRAPH", "이분 탐색": "BINARY_SEARCH", "투 포인터": "TWO_POINTERS", 백트래킹: "BACKTRACKING", 수학: "MATH", 기타: "ETC" };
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
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [types, setTypes] = useState<string[]>([]);
  const [platform, setPlatform] = useState<"PROGRAMMERS" | "BAEKJOON" | "LEETCODE">("PROGRAMMERS");
  const [difficulty, setDifficulty] = useState(DIFFICULTIES.PROGRAMMERS[0]);
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [showDifficultyGuide, setShowDifficultyGuide] = useState(false);
  const [isCommon, setIsCommon] = useState(canAddCommon && defaultCommon);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function toggleType(type: string) {
    setTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type],
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    const link = toWebUrl(url);
    if (!title.trim()) return setError("문제 이름을 입력해 주세요.");
    if (!link) return setError("문제 링크는 http:// 또는 https://로 시작해야 해요.");
    setError("");
    setIsSaving(true);
    const result = await postJson<Problem>(`/api/studies/${studyId}/problems`, {
      title: title.trim(),
      url: link,
      algorithmTypes: types.map((type) => ALGORITHM_TYPE_VALUES[type]),
      platform,
      difficulty,
      isCommon: canAddCommon && isCommon,
      date: dueDate,
      dueDate,
    });
    setIsSaving(false);
    if (result.error !== null) return setError(result.error);
    onSaved(result.data);
  }

  const difficultyLabel = (value: string) => value.replace("_", " ").replace("LV ", "Lv.");

  return (
    <form onSubmit={submit} className="grid gap-6">
      <h2 className="text-heading">{isCommon ? "공통 문제 등록" : "개인 문제 등록"}</h2>
      <label className="text-caption font-bold">
        문제 이름
        <Input
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="mt-2 font-normal"
        />
      </label>
      <label className="text-caption font-bold">
        문제 링크
        <Input
          required
          type="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://"
          className="mt-2 font-normal"
        />
        <span className="mt-2 block font-normal text-muted">
          같은 링크의 문제는 한 번만 등록할 수 있어요.
        </span>
      </label>

      <label className="text-caption font-bold">출제·목표 날짜<Input type="date" required value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="mt-2 font-normal" /></label>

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
                checked={types.includes(type)}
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
          <button type="button" className="text-primary underline" onClick={() => setShowDifficultyGuide((open) => !open)}>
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
        <select value={platform} onChange={(event) => { const next = event.target.value as typeof platform; setPlatform(next); setDifficulty(DIFFICULTIES[next][0]); }} className="min-h-11 rounded-control border-(length:--outline-width) border-outline bg-surface px-3 text-caption">
          <option value="PROGRAMMERS">프로그래머스</option>
          <option value="BAEKJOON">백준 (solved.ac)</option>
          <option value="LEETCODE">리트코드</option>
        </select>
        <select required value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="min-h-11 rounded-control border-(length:--outline-width) border-outline bg-surface px-3 text-caption">
          {DIFFICULTIES[platform].map((value) => <option key={value} value={value}>{difficultyLabel(value)}</option>)}
        </select>
      </div>

      {canAddCommon && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={isCommon}
            onChange={(event) => setIsCommon(event.target.checked)}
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
