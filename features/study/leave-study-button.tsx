"use client";

import { useState } from "react";
import { postJson } from "./post-json";

export function LeaveStudyButton({ studyId }: { studyId: string }) {
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function leave() {
    if (!confirm("스터디에서 탈퇴할까요? 풀이 기록은 유지돼요.")) return;
    setIsBusy(true);
    const result = await postJson(`/api/studies/${studyId}/leave`, {});
    if (result.error === null) return window.location.assign("/");
    setIsBusy(false);
    setError(result.error);
  }

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={leave}
        disabled={isBusy}
        className="min-h-11 text-caption text-danger underline underline-offset-4"
      >
        스터디 탈퇴
      </button>
      {error && (
        <p role="alert" className="text-caption text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
