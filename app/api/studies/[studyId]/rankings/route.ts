import { auth } from "@/auth";
import { readJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Member, Problem, StudyRecord } from "@/types/study";
import { calculateMemberScore } from "@/lib/scoring/calculate-member-score";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const { studyId } = await params;
  const members = await readJson<Member[]>("members.json", []);
  if (!members.some((item) => item.studyId === studyId && item.githubId === session.user.id && item.status === "ACTIVE")) return failure(API_ERRORS.FORBIDDEN);
  const records = await readJson<StudyRecord[]>(`records/${studyId}.json`, []);
  const problems = await readJson<Problem[]>(`problems/${studyId}.json`, []);
  return success(members.filter((item) => item.studyId === studyId && item.status === "ACTIVE").map((member) => ({ member, score: calculateMemberScore(member, records, problems) })).sort((a, b) => b.score - a.score));
}
