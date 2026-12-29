"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import type { StudyRecord } from "@/types/study";
import { STUDY_LEVELS, type StudyLevel } from "./study-level";

export function RecordEditForm({ studyId, recordId }: { studyId: string; recordId: string }) {
  const [record, setRecord] = useState<StudyRecord | null>(null);
  const [level, setLevel] = useState<StudyLevel | null>(null);
  const [codePath, setCodePath] = useState("");
  const [solutionUrl, setSolutionUrl] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/studies/${studyId}/records/${recordId}`)
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok || !body.success)
          throw new Error(body.error?.message ?? "기록을 불러오지 못했어요.");
        const value = body.data as StudyRecord;
        setRecord(value);
        setLevel(value.studyLevel);
        setCodePath(value.codePath ?? "");
        setSolutionUrl(value.solutionUrl ?? "");
      })
      .catch((error: unknown) =>
        setMessage(error instanceof Error ? error.message : "기록을 불러오지 못했어요."),
      );
  }, [studyId, recordId]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!level) return setMessage("이해한 정도를 선택해 주세요.");
    setSaving(true);
    setMessage("");
    const response = await fetch(`/api/studies/${studyId}/records/${recordId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studyLevel: level,
        codePath: codePath.trim() || undefined,
        solutionUrl: solutionUrl.trim() || undefined,
      }),
    });
    const body = await response.json();
    setSaving(false);
    setMessage(
      response.ok && body.success ? "수정했어요." : (body.error?.message ?? "수정하지 못했어요."),
    );
    if (response.ok && body.success) setRecord(body.data);
  }

  if (!record && !message) return <p className="text-muted">기록을 불러오는 중이에요.</p>;
  return (
    <form
      onSubmit={submit}
      className="grid gap-6 rounded-card border-(length:--outline-width) border-outline surface p-6"
    >
      <div>
        <p className="text-caption text-muted">풀이 기록 수정</p>
        <h1 className="text-display mt-2">기록을 수정해 주세요</h1>
      </div>
      <fieldset>
        <legend className="font-bold">얼마나 이해했나요?</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {STUDY_LEVELS.map((option) => (
            <label
              key={option.value}
              className="cursor-pointer rounded-control border-(length:--outline-width) choice border-outline px-4 py-3"
            >
              <input
                type="radio"
                name="studyLevel"
                value={option.value}
                checked={level === option.value}
                onChange={() => {
                  setLevel(option.value);
                  setMessage("");
                }}
                className="sr-only"
              />
              <span className="block font-bold">{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="text-caption font-bold">
        풀이 코드{" "}
        <Input
          value={codePath}
          onChange={(event) => setCodePath(event.target.value)}
          className="mt-2 font-normal"
        />
      </label>
      <label className="text-caption font-bold">
        정리 글 링크{" "}
        <Input
          type="url"
          value={solutionUrl}
          onChange={(event) => setSolutionUrl(event.target.value)}
          className="mt-2 font-normal"
        />
      </label>
      {message && (
        <p role="status" className="text-caption text-muted">
          {message}
        </p>
      )}
      <Button type="submit" disabled={saving}>
        {saving ? "수정하는 중" : "수정 내용 저장"}
      </Button>
    </form>
  );
}
