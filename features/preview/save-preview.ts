"use server";

import { toKstDate } from "@/features/study/date";
import type { Problem, Study, StudyRecord } from "@/types/study";
import { getPreviewStore, getPreviewUserId } from "./preview-store";

/** 미리보기에서 저장한 문제와 기록을 서버 메모리에만 담아 둡니다. */
export async function savePreview(url: string, body: unknown): Promise<unknown> {
  const userId = await getPreviewUserId();
  if (!userId) throw new Error("미리보기에서만 사용할 수 있습니다.");
  const store = getPreviewStore();
  const id = crypto.randomUUID();

  if (url.startsWith("/api/invitations/")) return null;
  // 만든 방의 이름과 목표를 예시 스터디에 덮어써서 정원에서 바로 볼 수 있게 합니다.
  if (url === "/api/studies" || url.endsWith("/repository")) {
    if (url === "/api/studies") Object.assign(store.study, body as Partial<Study>);
    return store.study;
  }

  const deferred = url.match(/\/recommendations\/([^/]+)\/defer$/);
  if (deferred) {
    const { deferredUntil } = body as { deferredUntil: string | null };
    const plan = { ...store.plans[userId] };
    if (deferredUntil) plan[deferred[1]] = deferredUntil;
    else delete plan[deferred[1]];
    store.plans[userId] = plan;
    return { deferredUntil };
  }
  if (url.endsWith("/settings")) return Object.assign(store.study, body as Partial<Study>);

  if (url.endsWith("/problems")) {
    const { level, ...input } = body as Omit<
      Problem,
      "id" | "normalizedUrl" | "createdBy" | "date"
    > & {
      level?: number;
    };
    const problem: Problem = {
      ...input,
      id,
      difficultyScore: level,
      normalizedUrl: input.url,
      createdBy: userId,
      date: toKstDate(new Date()),
    };
    store.problems.push(problem);
    return problem;
  }

  const input = body as Omit<StudyRecord, "id" | "memberId" | "recordedAt">;
  const record: StudyRecord = {
    ...input,
    id,
    memberId: userId,
    recordedAt: new Date().toISOString(),
  };
  store.records.push(record);
  return record;
}
