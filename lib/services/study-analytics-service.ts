import { problemRepository } from "@/lib/repositories/problem-repository";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";
import { studyRecordRepository } from "@/lib/repositories/study-record-repository";
import { calculateMemberScore } from "@/lib/scoring/calculate-member-score";
import { calculateTerritoryArea } from "@/lib/scoring/calculate-territory-area";
import { recommendationRepository } from "@/lib/repositories/recommendation-repository";

function kstDate(offsetDays = 0) {
  const now = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now);
}

export async function getRankings(studyId: string) {
  const [members, records, problems] = await Promise.all([studyMemberRepository.findActiveMembersAsDomain(studyId), studyRecordRepository.findByStudyId(studyId), problemRepository.findByStudyId(studyId)]);
  return members.map((member) => ({ member, score: calculateMemberScore(member, records, problems) })).sort((a, b) => b.score - a.score);
}
export async function getTerritory(studyId: string) {
  const [members, records, problems] = await Promise.all([studyMemberRepository.findActiveMembersAsDomain(studyId), studyRecordRepository.findByStudyId(studyId), problemRepository.findByStudyId(studyId)]);
  return members.map((member) => ({ member, area: calculateTerritoryArea(member, records, problems) }));
}
export async function getRecommendations(studyId: string, memberId: string) {
  const [records, problems, deferrals] = await Promise.all([studyRecordRepository.findByStudyId(studyId), problemRepository.findByStudyId(studyId), recommendationRepository.findForMember(studyId, memberId)]);
  const ids = new Set(records.filter((record) => record.memberId === memberId && ["AI_HELP", "LOW_CONFIDENCE", "NEED_MORE_PRACTICE"].includes(record.studyLevel)).map((record) => record.problemId));
  const today = kstDate();
  const deferredToday = new Set(deferrals.filter((item) => item.deferredUntil > today).map((item) => item.problemId));
  return problems.filter((problem) => ids.has(problem.id) && !deferredToday.has(problem.id));
}

export async function deferRecommendationUntilTomorrow(studyId: string, memberId: string, problemId: string) {
  return deferRecommendationUntil(studyId, memberId, problemId, kstDate(1));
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
