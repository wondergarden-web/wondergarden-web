import { API_ERRORS } from "@/lib/api-error";
import { getDifficultyScore, isDifficultyForPlatform } from "@/lib/problems/difficulty";
import { problemRepository } from "@/lib/repositories/problem-repository";
import { studyRepository } from "@/lib/repositories/study-repository";
import type { AlgorithmType, ProblemDifficulty, ProblemPlatform } from "@/types/study";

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
  algorithmTypes?: AlgorithmType[];
  isCommon?: boolean;
  date?: string;
  dueDate?: string;
}) {
  const title = input.title?.trim();
  const url = input.url?.trim();
  const isCommon = input.isCommon === true;
  const date = input.date ?? new Date().toISOString().slice(0, 10);

  if (!title || !url) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "문제명과 링크는 필수입니다.");
  if (isCommon && input.userRole !== "ADMIN") throw new ProblemServiceError(API_ERRORS.FORBIDDEN, "공통 문제는 방장만 등록할 수 있습니다.");
  if (!input.platform || !PLATFORMS.includes(input.platform)) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "지원하지 않는 문제 플랫폼입니다.");
  if (!input.difficulty || !isDifficultyForPlatform(input.platform, input.difficulty)) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "플랫폼에 맞는 난이도를 선택해야 합니다.");
  if ((input.algorithmTypes ?? []).some((type) => !ALGORITHM_TYPES.includes(type))) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "지원하지 않는 알고리즘 유형입니다.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "출제 날짜 형식이 올바르지 않습니다.");

  const normalizedUrl = url.replace(/\/$/, "");
  if (await problemRepository.findByNormalizedUrl(input.studyId, normalizedUrl)) throw new ProblemServiceError(API_ERRORS.CONFLICT, "이미 등록된 문제입니다.");

  if (isCommon) {
    const study = await studyRepository.findById(input.studyId);
    if (!study) throw new ProblemServiceError(API_ERRORS.NOT_FOUND, "스터디를 찾을 수 없습니다.");
    const count = await problemRepository.countCommonByDate(input.studyId, date);
    if (count >= study.dailyProblemCount) throw new ProblemServiceError(API_ERRORS.CONFLICT, `해당 날짜의 공통 문제는 ${study.dailyProblemCount}개까지 등록할 수 있습니다.`);
  }

  const dueDate = input.dueDate ?? date;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) throw new ProblemServiceError(API_ERRORS.INVALID_INPUT, "목표 날짜 형식이 올바르지 않습니다.");
  return problemRepository.create(input.studyId, { id: crypto.randomUUID(), title, url, normalizedUrl, platform: input.platform, algorithmTypes: input.algorithmTypes ?? [], difficulty: input.difficulty, difficultyScore: getDifficultyScore(input.platform, input.difficulty), isCommon, createdBy: input.userId, date, dueDate });
}
