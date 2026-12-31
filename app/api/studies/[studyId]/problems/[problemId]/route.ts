import { readData } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Problem, StudyRecord } from "@/types/study";
import { requireStudyMember } from "@/lib/auth/require-study-member";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ studyId: string; problemId: string }> },
) {
  const { studyId, problemId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;

  const problems = await readData<Problem[]>(`problems/${studyId}.json`, []);
  const problem = problems.find((item) => item.id === problemId);
  if (!problem) return failure(API_ERRORS.NOT_FOUND, "문제가 없습니다.");

  const records = await readData<StudyRecord[]>(`records/${studyId}.json`, []);
  return success({ problem, records: records.filter((record) => record.problemId === problemId) });
}
