import { problemRepository } from "@/lib/repositories/problem-repository";
import { recommendationRepository } from "@/lib/repositories/recommendation-repository";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";
import { studyRecordRepository } from "@/lib/repositories/study-record-repository";
import { studyRepository } from "@/lib/repositories/study-repository";
import type { Member, Study, StudyRecord } from "@/types/study";

export async function findStudyView(githubId: string) {
  const meRow = await studyMemberRepository.findActiveByGithubId(githubId);
  if (!meRow) return null;
  const [studyRow, memberRows, problems, records, deferrals] = await Promise.all([
    studyRepository.findById(meRow.studyId),
    studyMemberRepository.findActiveByStudyId(meRow.studyId),
    problemRepository.findByStudyId(meRow.studyId),
    studyRecordRepository.findByStudyId(meRow.studyId),
    recommendationRepository.findForMember(meRow.studyId, githubId),
  ]);
  if (!studyRow) return null;
  const study = { id: studyRow.id, name: studyRow.name, dailyProblemCount: studyRow.dailyProblemCount, weeklyProblemCount: studyRow.weeklyProblemCount, rules: studyRow.rules ?? undefined, startDate: studyRow.startDate ?? undefined, finalGoalDate: studyRow.finalGoalDate ?? undefined, milestones: (studyRow.milestones as Study["milestones"]) ?? undefined, maxMembers: studyRow.maxMembers ?? undefined, retryIntervalDays: studyRow.retryIntervalDays, status: studyRow.status } satisfies Study;
  const members = memberRows.map((row) => ({ githubId: row.githubId, githubLogin: row.user.githubLogin, studyId: row.studyId, displayName: row.displayName, role: row.role, status: row.status, color: row.color ?? undefined, joinedAt: row.joinedAt.toISOString() })) as Member[];
  const me = members.find((member) => member.githubId === githubId)!;
  /** 내가 옮긴 날짜. 문제 id → 풀기로 한 날 */
  const plan = Object.fromEntries(deferrals.map((item) => [item.problemId, item.deferredUntil]));
  return { me, study, members, problems, records: records as StudyRecord[], plan };
}
