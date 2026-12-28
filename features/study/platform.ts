import type { Problem, ProblemPlatform } from "@/types/study";

export const PLATFORMS: { id: ProblemPlatform; label: string; host: string }[] = [
  { id: "BAEKJOON", label: "백준", host: "acmicpc.net" },
  { id: "PROGRAMMERS", label: "프로그래머스", host: "programmers.co.kr" },
  { id: "LEETCODE", label: "리트코드", host: "leetcode.com" },
];

const TIERS: Record<string, string> = {
  LV: "Lv.",
  BRONZE: "브론즈 ",
  SILVER: "실버 ",
  GOLD: "골드 ",
  PLATINUM: "플래티넘 ",
  DIAMOND: "다이아 ",
  RUBY: "루비 ",
};

/** 카드에 적는 난이도. 예전에 사이트 난이도로 등록한 문제는 "골드 3"처럼, 나머지는 "난이도 3"처럼 씁니다. */
export function difficultyLabel({ difficulty, difficultyScore }: Problem): string | null {
  if (!difficulty) return difficultyScore ? `난이도 ${difficultyScore}` : null;
  const [tier, rank] = difficulty.split("_");
  return rank ? `${TIERS[tier] ?? tier}${rank}` : tier[0] + tier.slice(1).toLowerCase();
}

/** 문제 링크로 사이트를 알아냅니다. 모르는 주소면 null입니다. */
export function platformOf(url: string): ProblemPlatform | null {
  return PLATFORMS.find(({ host }) => url.includes(host))?.id ?? null;
}
