import { readJson } from "@/lib/github/data-repository";
import { success } from "@/lib/api-response";
import type { Member, Problem, StudyRecord } from "@/types/study";
import { requireStudyMember } from "@/lib/auth/require-study-member";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const members = await readJson<Member[]>("members.json", []);
  const records = await readJson<StudyRecord[]>(`records/${studyId}.json`, []);
  const problems = await readJson<Problem[]>(`problems/${studyId}.json`, []);
  const ids = new Set(records.filter((record) => record.memberId === result.user.id && ["AI_HELP", "NEED_MORE_PRACTICE"].includes(record.studyLevel)).map((record) => record.problemId));
  return success(problems.filter((problem) => ids.has(problem.id)));
}
