import { addDays } from "@/features/study/date";
import { findRetries } from "@/features/study/my-progress";
import { kstToday } from "@/lib/date";
import { studyRepository } from "@/lib/repositories/study-repository";
import { problemRepository } from "@/lib/repositories/problem-repository";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";
import { studyRecordRepository } from "@/lib/repositories/study-record-repository";
import { calculateMemberScore } from "@/lib/scoring/calculate-member-score";
import { calculateTerritoryArea } from "@/lib/scoring/calculate-territory-area";
import { recommendationRepository } from "@/lib/repositories/recommendation-repository";

export async function getRankings(studyId: string) {
  const [members, records, problems] = await Promise.all([studyMemberRepository.findActiveMembersAsDomain(studyId), studyRecordRepository.findByStudyId(studyId), problemRepository.findByStudyId(studyId)]);
  return members.map((member) => ({ member, score: calculateMemberScore(member, records, problems) })).sort((a, b) => b.score - a.score);
}
export async function getTerritory(studyId: string) {
  const [members, records, problems] = await Promise.all([studyMemberRepository.findActiveMembersAsDomain(studyId), studyRecordRepository.findByStudyId(studyId), problemRepository.findByStudyId(studyId)]);
  return members.map((member) => ({ member, area: calculateTerritoryArea(member, records, problems) }));
}
/** 오늘까지 다시 풀 문제. 화면의 다시 풀기 목록과 같은 계산을 씁니다. */
export async function getRecommendations(studyId: string, memberId: string) {
  const [study, records, problems, deferrals] = await Promise.all([studyRepository.findById(studyId), studyRecordRepository.findByStudyId(studyId), problemRepository.findByStudyId(studyId), recommendationRepository.findForMember(studyId, memberId)]);
  const plan = Object.fromEntries(deferrals.map((item) => [item.problemId, item.deferredUntil]));
  const mine = records.filter((record) => record.memberId === memberId);
  return findRetries(problems, mine, kstToday(), study?.retryIntervalDays || null, plan)
    .filter(({ group }) => group === "late" || group === "today")
    .map(({ problem }) => problem);
}

export async function deferRecommendationUntilTomorrow(studyId: string, memberId: string, problemId: string) {
  return deferRecommendationUntil(studyId, memberId, problemId, addDays(kstToday(), 1));
}

export async function deferRecommendationUntil(studyId: string, memberId: string, problemId: string, deferredUntil: string) {
  const problem = await problemRepository.findById(studyId, problemId);
  if (!problem) return null;
  return recommendationRepository.deferUntilTomorrow(studyId, memberId, problemId, deferredUntil);
}

export async function replaceRecommendation(studyId: string, memberId: string, problemId: string) {
  const [current, recommendations, problems] = await Promise.all([
    problemRepository.findById(studyId, problemId),
    getRecommendations(studyId, memberId),
    problemRepository.findByStudyId(studyId),
  ]);
  if (!current) return null;
  const currentTypes = new Set(current.algorithmTypes);
  const candidate = recommendations.find((problem) => problem.id !== problemId && problem.algorithmTypes.some((type) => currentTypes.has(type)))
    ?? recommendations.find((problem) => problem.id !== problemId)
    ?? problems.find((problem) => problem.id !== problemId && problem.date === current.date && !problem.isCommon);
  return candidate ?? null;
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
