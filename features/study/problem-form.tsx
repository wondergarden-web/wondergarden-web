"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import type { Problem } from "@/types/study";
import { postJson } from "./post-json";
import { toWebUrl } from "./url";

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
      algorithmTypes: types,
      isCommon: canAddCommon && isCommon,
    });
    setIsSaving(false);
    if (result.error !== null) return setError(result.error);
    onSaved(result.data);
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      <h2 className="text-heading">문제 추가</h2>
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
