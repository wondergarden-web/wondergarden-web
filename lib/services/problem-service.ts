import { API_ERRORS } from "@/lib/api-error";
import { countCommon, getPeriods } from "@/features/study/period";
import { normalizeUrl } from "@/features/study/url";
import { isDateString, kstToday } from "@/lib/date";
import { getDifficultyScore, isDifficultyForPlatform } from "@/lib/problems/difficulty";
import { problemRepository } from "@/lib/repositories/problem-repository";
import { studyRepository } from "@/lib/repositories/study-repository";
import type { AlgorithmType, ProblemDifficulty, ProblemPlatform, Study } from "@/types/study";

const PLATFORMS: ProblemPlatform[] = ["BAEKJOON", "LEETCODE", "PROGRAMMERS"];
const ALGORITHM_TYPES: AlgorithmType[] = ["IMPLEMENTATION", "STRING", "SORTING", "GREEDY", "DP", "BFS", "DFS", "GRAPH", "BINARY_SEARCH", "TWO_POINTERS", "BACKTRACKING", "MATH", "ETC"];

export class ProblemServiceError extends Error {
  constructor(public readonly apiError: (typeof API_ERRORS)[keyof typeof API_ERRORS], message: string) {
    super(message);
  }
}

export async function registerProblem(input: {
  studyId: string;
  userId: string;
  userRole: "ADMIN" | "MEMBER";
  title?: string;
  url?: string;
  platform?: ProblemPlatform;
  difficulty?: ProblemDifficulty;
  /** 사이트와 상관없는 1~5단계 난이도. 안 골라도 됩니다. */
  level?: number;
  algorithmTypes?: AlgorithmType[];
  isCommon?: boolean;
  date?: string;
  dueDate?: string;
}) {
  const title = input.title?.trim();
  const url = input.url?.trim();
  const isCommon = input.isCommon === true;
  const today = kstToday();
  const date = input.date ?? today;

  if (!title || !url) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "문제명과 링크는 필수입니다.");
  if (isCommon && input.userRole !== "ADMIN") throw new ProblemServiceError(API_ERRORS.FORBIDDEN, "공통 문제는 방장만 등록할 수 있습니다.");
  if (title.length > 100) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "문제 이름은 100자까지 입력할 수 있습니다.");
  if (input.platform && !PLATFORMS.includes(input.platform)) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "지원하지 않는 문제 플랫폼입니다.");
  if (input.difficulty && (!input.platform || !isDifficultyForPlatform(input.platform, input.difficulty))) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "플랫폼에 맞는 난이도를 선택해야 합니다.");
  if (input.level !== undefined && ![1, 2, 3, 4, 5].includes(input.level)) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "문제 난이도는 1에서 5 사이여야 합니다.");
  if ((input.algorithmTypes ?? []).some((type) => !ALGORITHM_TYPES.includes(type))) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "지원하지 않는 알고리즘 유형입니다.");
  if (!isDateString(date)) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "출제 날짜 형식이 올바르지 않습니다.");

  const normalizedUrl = normalizeUrl(url);
  if (await problemRepository.findByNormalizedUrl(input.studyId, normalizedUrl)) throw new ProblemServiceError(API_ERRORS.CONFLICT, "이미 등록된 문제입니다.");

  // 공통 문제는 방장이 정한 주기마다 정한 개수까지 등록합니다.
  let dueDate = input.dueDate;
  if (dueDate !== undefined && !isDateString(dueDate)) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "목표 날짜 형식이 올바르지 않습니다.");
  if (isCommon) {
    const study = await studyRepository.findById(input.studyId);
    if (!study) throw new ProblemServiceError(API_ERRORS.NOT_FOUND, "스터디를 찾을 수 없습니다.");
    const periods = getPeriods({ ...study, startDate: study.startDate ?? undefined, milestones: (study.milestones as Study["milestones"]) ?? undefined }, today);
    const target = dueDate ?? today;
    const period = periods.find((item) => item.startDate <= target && target <= item.endDate);
    if (!period || period.endDate < today) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "진행 중이거나 앞으로 올 주기를 선택해 주세요.");
    if (countCommon(await problemRepository.findByStudyId(input.studyId), period) >= period.commonCount) throw new ProblemServiceError(API_ERRORS.CONFLICT, `${period.name}의 공통 문제는 ${period.commonCount}개까지 등록할 수 있습니다.`);
    dueDate = period.endDate;
  }

  const difficultyScore = input.level ?? (input.platform && input.difficulty ? getDifficultyScore(input.platform, input.difficulty) : undefined);
  return problemRepository.create(input.studyId, { id: crypto.randomUUID(), title, url, normalizedUrl, platform: input.platform, algorithmTypes: input.algorithmTypes ?? [], difficulty: input.difficulty, difficultyScore, isCommon, createdBy: input.userId, date, dueDate });
}
