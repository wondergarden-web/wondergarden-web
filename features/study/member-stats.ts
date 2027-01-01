import type { FlowerColor } from "@/features/garden/palette";
import { calculateRecordScore } from "@/lib/scoring/calculate-record-score";
import type { AlgorithmType, Problem, StudyRecord } from "@/types/study";
import { ALGORITHM_LABELS } from "./algorithm-type";
import { addDays, solvedOn, weekdayOf } from "./date";
import { STUDY_LEVELS, type StudyLevel } from "./study-level";

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

export type SolvedItem = {
  id: string;
  problemId: string;
  title: string;
  types: string[];
  level: StudyLevel;
  date: string;
  isRetry: boolean;
};

/** 한 달 동안의 자세한 숫자 */
export type MemberStats = {
  score: number;
  solved: number;
  /** 그날까지 나온 공통 문제 중 푼 것 */
  commonDone: number;
  commonTotal: number;
  /** 한 문제라도 푼 날 */
  activeDays: number;
  dayTotal: number;
  /** 가장 길게 이어서 푼 날 수 */
  streak: number;
  retried: number;
  levels: { level: StudyLevel; count: number }[];
  weekdays: { label: string; count: number }[];
  types: { label: string; count: number }[];
  items: SolvedItem[];
};

type StatsInput = {
  /** 이 멤버의 기록만 */
  records: StudyRecord[];
  problems: Problem[];
  /** 볼 달의 첫날과 마지막으로 셀 날 */
  from: string;
  until: string;
};

export function buildMemberStats({ records, problems, from, until }: StatsInput): MemberStats {
  const problemById = new Map(problems.map((problem) => [problem.id, problem]));
  // 지도와 같은 규칙: 같은 문제를 또 기록한 것은 다시 풀기일 때만 셉니다.
  const seen = new Set<string>();
  const counted = [...records]
    .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))
    .flatMap((record) => {
      const problem = problemById.get(record.problemId);
      if (!problem) return [];
      const isRepeat = seen.has(record.problemId) && !record.isRetry;
      seen.add(record.problemId);
      const date = solvedOn(record);
      return isRepeat || date < from || date > until ? [] : [{ record, problem, date }];
    });

  const days = new Set(counted.map(({ date }) => date));
  let streak = 0;
  let run = 0;
  let dayTotal = 0;
  for (let date = from; date <= until; date = addDays(date, 1)) {
    dayTotal += 1;
    run = days.has(date) ? run + 1 : 0;
    streak = Math.max(streak, run);
  }

  const commons = problems.filter(
    ({ isCommon, date }) => isCommon && from <= date && date <= until,
  );
  const typeCounts = new Map<AlgorithmType, number>();
  for (const { problem } of counted) {
    for (const type of problem.algorithmTypes) {
      typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1);
    }
  }

  return {
    score: counted.reduce(
      (sum, { record, problem }) => sum + calculateRecordScore(record, problem),
      0,
    ),
    solved: counted.length,
    commonDone: commons.filter(({ id }) => seen.has(id)).length,
    commonTotal: commons.length,
    activeDays: days.size,
    dayTotal,
    streak,
    retried: counted.filter(({ record }) => record.isRetry).length,
    levels: STUDY_LEVELS.map(({ value }) => ({
      level: value,
      count: counted.filter(({ record }) => record.studyLevel === value).length,
    })),
    weekdays: WEEKDAYS.map((label) => ({
      label,
      count: counted.filter(({ date }) => weekdayOf(date) === label).length,
    })),
    types: [...typeCounts]
      .map(([type, count]) => ({ label: ALGORITHM_LABELS[type], count }))
      .sort((a, b) => b.count - a.count),
    items: counted
      .map(({ record, problem, date }) => ({
        id: record.id,
        problemId: problem.id,
        title: problem.title,
        types: problem.algorithmTypes.map((type) => ALGORITHM_LABELS[type]),
        level: record.studyLevel,
        date,
        isRetry: record.isRetry,
      }))
      .sort((a, b) => b.date.localeCompare(a.date)),
  };
}

export function percentOf(part: number, whole: number) {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

export type AwardWinner = { id: string; name: string; color: FlowerColor };
export type Award = {
  id: string;
  title: string;
  /** 시상식에서 이름을 부르기 전에 읽는 말 */
  question: string;
  /** 무엇으로 뽑는 상인지 */
  rule: string;
  value: string;
  winners: AwardWinner[];
  /** 이 부문에서 멤버 모두의 결과. 잘한 순서입니다. */
  standings: (AwardWinner & { value: string; isWinner: boolean })[];
};

type Candidate = AwardWinner & { stats: MemberStats };
type AwardRule = {
  id: string;
  title: string;
  question: string;
  rule: string;
  /** 너무 적게 푼 사람은 빼고 비율로 겨루는 상 */
  isRate?: boolean;
  scoreOf: (stats: MemberStats) => number;
  valueOf: (stats: MemberStats) => string;
};

/** 비율로 겨루는 상은 너무 적게 푼 사람이 받지 않게 합니다. */
const MIN_SOLVED = 5;
const countOf = (stats: MemberStats, level: StudyLevel) =>
  stats.levels.find((item) => item.level === level)?.count ?? 0;
const weekendOf = ({ weekdays }: MemberStats) => weekdays[5].count + weekdays[6].count;
const rateOf = (stats: MemberStats, count: number) =>
  stats.solved < MIN_SOLVED ? 0 : percentOf(count, stats.solved);

const AWARDS: AwardRule[] = [
  {
    id: "days",
    title: "개근상",
    question: "가장 많은 날에 문제를 푼 멤버는?",
    rule: "한 문제라도 푼 날이 가장 많은 멤버에게 드려요.",
    scoreOf: ({ activeDays }) => activeDays,
    valueOf: ({ activeDays, dayTotal }) => `${dayTotal}일 중 ${activeDays}일`,
  },
  {
    id: "streak",
    title: "물뿌리개상",
    question: "가장 오래 이어서 푼 멤버는?",
    rule: "하루도 거르지 않고 이어서 푼 날이 가장 긴 멤버에게 드려요.",
    scoreOf: ({ streak }) => (streak > 1 ? streak : 0),
    valueOf: ({ streak }) => `${streak}일 연속`,
  },
  {
    id: "mastered",
    title: "활짝 핀 꽃상",
    question: "푼 문제를 가장 잘 정복한 멤버는?",
    rule: '푼 문제 중 "이 문제를 거의 정복함"으로 기록한 비율이 가장 높은 멤버에게 드려요.',
    isRate: true,
    scoreOf: (stats) => rateOf(stats, countOf(stats, "MASTERED")),
    valueOf: (stats) => `정복 ${rateOf(stats, countOf(stats, "MASTERED"))}%`,
  },
  {
    id: "honest",
    title: "솔직한 새싹상",
    question: "도움받은 것도 가장 솔직하게 기록한 멤버는?",
    rule: '푼 문제 중 "AI의 도움을 받음"으로 솔직하게 기록한 비율이 가장 높은 멤버에게 드려요.',
    isRate: true,
    scoreOf: (stats) => rateOf(stats, countOf(stats, "AI_HELP")),
    valueOf: (stats) => `AI 도움 기록 ${rateOf(stats, countOf(stats, "AI_HELP"))}%`,
  },
  {
    id: "retry",
    title: "다시 피운 꽃상",
    question: "다시 풀기를 가장 많이 한 멤버는?",
    rule: "전에 푼 문제를 다시 푼 횟수가 가장 많은 멤버에게 드려요.",
    scoreOf: ({ retried }) => retried,
    valueOf: ({ retried }) => `다시 풀기 ${retried}회`,
  },
  {
    id: "weekend",
    title: "주말 정원사상",
    question: "주말에도 정원을 가장 많이 돌본 멤버는?",
    rule: "푼 문제 중 토요일과 일요일에 푼 비율이 가장 높은 멤버에게 드려요.",
    isRate: true,
    scoreOf: (stats) => rateOf(stats, weekendOf(stats)),
    valueOf: (stats) => `주말에 ${rateOf(stats, weekendOf(stats))}%`,
  },
  {
    id: "focus",
    title: "한 우물상",
    question: "한 유형에 가장 집중한 멤버는?",
    rule: "푼 문제 중 가장 많이 푼 한 가지 유형의 비율이 가장 높은 멤버에게 드려요.",
    isRate: true,
    scoreOf: (stats) => rateOf(stats, stats.types[0]?.count ?? 0),
    valueOf: (stats) => `한 유형만 ${rateOf(stats, stats.types[0]?.count ?? 0)}%`,
  },
  {
    id: "solved",
    title: "문제 사냥꾼상",
    question: "가장 많은 문제를 푼 멤버는?",
    rule: "해당 월에 푼 문제가 가장 많은 멤버에게 드려요.",
    scoreOf: ({ solved }) => solved,
    valueOf: ({ solved }) => `${solved}문제`,
  },
];

/** 부문마다 가장 뛰어난 멤버를 뽑습니다. 아무도 하지 않았거나 모두 똑같은 부문은 뺍니다. */
export function pickAwards(candidates: Candidate[]): Award[] {
  return AWARDS.flatMap(({ id, title, question, rule, isRate, scoreOf, valueOf }): Award[] => {
    const scored = candidates
      .map(({ stats, id: memberId, name, color }) => ({
        winner: { id: memberId, name, color },
        score: scoreOf(stats),
        value: isRate && stats.solved < MIN_SOLVED ? "기록 부족" : valueOf(stats),
      }))
      .sort((a, b) => b.score - a.score);
    const best = scored[0]?.score ?? 0;
    const winners = scored.filter(({ score }) => score === best);
    if (best === 0 || (candidates.length > 1 && winners.length === candidates.length)) return [];
    return [
      {
        id,
        title,
        question,
        rule: isRate ? `${rule} ${MIN_SOLVED}문제 이상 푼 멤버끼리 비교해요.` : rule,
        value: winners[0].value,
        winners: winners.map(({ winner }) => winner),
        standings: scored.map(({ winner, score, value }) => ({
          ...winner,
          value,
          isWinner: score === best,
        })),
      },
    ];
  });
}
