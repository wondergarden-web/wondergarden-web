import { readData } from "@/lib/github/data-repository";
import { success } from "@/lib/api-response";
import type { Member, Problem, StudyRecord } from "@/types/study";
import { calculateMemberScore } from "@/lib/scoring/calculate-member-score";
import { requireStudyMember } from "@/lib/auth/require-study-member";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const members = await readData<Member[]>("members.json", []);
  const records = await readData<StudyRecord[]>(`records/${studyId}.json`, []);
  const problems = await readData<Problem[]>(`problems/${studyId}.json`, []);
  return success(members.filter((item) => item.studyId === studyId && item.status === "ACTIVE").map((member) => ({ member, score: calculateMemberScore(member, records, problems) })).sort((a, b) => b.score - a.score));
}
