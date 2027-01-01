import { apiRequest } from "@/lib/api-client";
import type { Problem } from "@/types/study";

export function createProblem(studyId: string, input: Partial<Problem>) {
  return apiRequest<Problem>(`/api/studies/${studyId}/problems`, { method: "POST", body: JSON.stringify(input) });
}
