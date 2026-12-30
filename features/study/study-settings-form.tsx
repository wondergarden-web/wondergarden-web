"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GoalStep, IntroStep, SetupStep } from "@/features/onboarding/room-form";
import { toDraft, toStudyRequest, type RoomDraft } from "@/features/onboarding/room-draft";
import type { Study } from "@/types/study";
import { postJson } from "./post-json";

/** 스터디를 만들 때 정한 값을 다시 고칩니다. 끝난 주기와 시작날짜는 바꿀 수 없습니다. */
export function StudySettingsForm({ study, today }: { study: Study; today: string }) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => toDraft(study, today));
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function change(next: Partial<RoomDraft>) {
    setMessage(null);
    setDraft((prev) => ({ ...prev, ...next }));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) {
      return setMessage({ text: "스터디 이름을 입력해 주세요.", isError: true });
    }
    setIsSaving(true);
    const { error } = await postJson(
      `/api/studies/${study.id}/settings`,
      toStudyRequest(draft, today),
      "PATCH",
    );
    setIsSaving(false);
    setMessage(error ? { text: error, isError: true } : { text: "저장했어요.", isError: false });
    router.refresh();
  }

  async function remove() {
    if (!confirm("스터디와 문제, 풀이 기록이 모두 삭제되며 복구할 수 없어요. 삭제할까요?")) return;
    setIsSaving(true);
    const { error } = await postJson(`/api/studies/${study.id}`, {}, "DELETE");
    if (error === null) return window.location.assign("/");
    setIsSaving(false);
    setMessage({ text: error, isError: true });
  }

  return (
    <form onSubmit={save} className="grid gap-10">
      <IntroStep draft={draft} onChange={change} />
      <GoalStep draft={draft} onChange={change} lockedBefore={today} />
      <SetupStep draft={draft} onChange={change} />
      {/* 설정이 길어서, 어디까지 내려가도 저장 버튼이 보이게 붙여 둡니다. */}
      <div className="sticky bottom-22 z-2 grid gap-3 surface pt-3 shadow-[0_2rem_0_var(--color-surface)] min-[56rem]:bottom-4">
        {message && (
          <p
            role={message.isError ? "alert" : "status"}
            className={message.isError ? "text-danger" : ""}
          >
            {message.text}
          </p>
        )}
        <Button type="submit" variant="wide" disabled={isSaving}>
          {isSaving ? "저장하는 중" : "설정 저장"}
        </Button>
      </div>
      <button
        type="button"
        onClick={remove}
        disabled={isSaving}
        className="min-h-11 w-fit justify-self-center text-caption text-danger underline underline-offset-4"
      >
        스터디 삭제
      </button>
    </form>
  );
}
