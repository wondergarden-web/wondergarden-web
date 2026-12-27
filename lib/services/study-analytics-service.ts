import { problemRepository } from "@/lib/repositories/problem-repository";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";
import { studyRecordRepository } from "@/lib/repositories/study-record-repository";
import { calculateMemberScore } from "@/lib/scoring/calculate-member-score";
import { calculateTerritoryArea } from "@/lib/scoring/calculate-territory-area";

export async function getRankings(studyId: string) {
  const [members, records, problems] = await Promise.all([studyMemberRepository.findActiveMembersAsDomain(studyId), studyRecordRepository.findByStudyId(studyId), problemRepository.findByStudyId(studyId)]);
  return members.map((member) => ({ member, score: calculateMemberScore(member, records, problems) })).sort((a, b) => b.score - a.score);
}
export async function getTerritory(studyId: string) {
  const [members, records, problems] = await Promise.all([studyMemberRepository.findActiveMembersAsDomain(studyId), studyRecordRepository.findByStudyId(studyId), problemRepository.findByStudyId(studyId)]);
  return members.map((member) => ({ member, area: calculateTerritoryArea(member, records, problems) }));
}
export async function getRecommendations(studyId: string, memberId: string) {
  const [records, problems] = await Promise.all([studyRecordRepository.findByStudyId(studyId), problemRepository.findByStudyId(studyId)]);
  const ids = new Set(records.filter((record) => record.memberId === memberId && ["AI_HELP", "LOW_CONFIDENCE", "NEED_MORE_PRACTICE"].includes(record.studyLevel)).map((record) => record.problemId));
  return problems.filter((problem) => ids.has(problem.id));
}

export async function getMemberDetail(studyId: string, memberId: string) {
  const [member, records, problems] = await Promise.all([
    studyMemberRepository.findActiveMemberAsDomain(studyId, memberId),
    studyRecordRepository.findByStudyId(studyId),
    problemRepository.findByStudyId(studyId),
  ]);
  if (!member) return null;
  const memberRecords = records.filter((record) => record.memberId === memberId);
  return { member, area: calculateTerritoryArea(member, records, problems), records: memberRecords };
}
