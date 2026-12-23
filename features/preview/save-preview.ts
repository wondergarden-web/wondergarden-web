"use server";

import { toKstDate } from "@/features/study/date";
import type { Problem, StudyRecord } from "@/types/study";
import { getPreviewStore, getPreviewUserId } from "./preview-store";

/** 미리보기에서 저장한 문제와 기록을 서버 메모리에만 담아 둡니다. */
export async function savePreview(url: string, body: unknown): Promise<unknown> {
  const userId = await getPreviewUserId();
  if (!userId) throw new Error("미리보기에서만 쓸 수 있습니다.");
  const store = getPreviewStore();
  const id = crypto.randomUUID();

  if (url.endsWith("/problems")) {
    const input = body as Pick<Problem, "title" | "url" | "algorithmTypes" | "isCommon">;
    const problem: Problem = {
      ...input,
      id,
      normalizedUrl: input.url,
      createdBy: userId,
      date: toKstDate(new Date()),
    };
    store.problems.push(problem);
    return problem;
  }

  const input = body as Pick<StudyRecord, "problemId" | "studyLevel" | "codePath" | "solutionUrl">;
  const record: StudyRecord = {
    isRetry: false,
    ...input,
    id,
    memberId: userId,
    recordedAt: new Date().toISOString(),
  };
  store.records.push(record);
  return record;
}
