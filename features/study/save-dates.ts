import { postJson } from "./post-json";

/** 문제를 풀 날을 저장합니다. null은 옮긴 날짜를 지웁니다. 실패하면 화면에 보여줄 문구를 돌려줍니다. */
export async function saveDates(studyId: string, dates: Record<string, string | null>) {
  const results = await Promise.all(
    Object.entries(dates).map(([id, deferredUntil]) =>
      postJson(`/api/studies/${studyId}/recommendations/${id}/defer`, { deferredUntil }),
    ),
  );
  return results.find(({ error }) => error !== null)?.error ?? null;
}
