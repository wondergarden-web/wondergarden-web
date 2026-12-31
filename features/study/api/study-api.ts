import { apiRequest } from "@/lib/api-client";
import type { Study } from "@/types/study";

export function createStudy(input: Partial<Study> & { name: string; dailyProblemCount: number }) {
  return apiRequest<Study>("/api/studies", { method: "POST", body: JSON.stringify(input) });
}
