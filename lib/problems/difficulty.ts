import type { ProblemPlatform } from "@/types/study";

export const DIFFICULTIES: Record<ProblemPlatform, readonly string[]> = {
  PROGRAMMERS: ["LV_0", "LV_1", "LV_2", "LV_3", "LV_4", "LV_5"],
  BAEKJOON: ["BRONZE_5", "BRONZE_4", "BRONZE_3", "BRONZE_2", "BRONZE_1", "SILVER_5", "SILVER_4", "SILVER_3", "SILVER_2", "SILVER_1", "GOLD_5", "GOLD_4", "GOLD_3", "GOLD_2", "GOLD_1", "PLATINUM_5", "PLATINUM_4", "PLATINUM_3", "PLATINUM_2", "PLATINUM_1", "DIAMOND_5", "DIAMOND_4", "DIAMOND_3", "DIAMOND_2", "DIAMOND_1", "RUBY_5", "RUBY_4", "RUBY_3", "RUBY_2", "RUBY_1"],
  LEETCODE: ["EASY", "MEDIUM", "HARD"],
};

export function isDifficultyForPlatform(platform: ProblemPlatform, difficulty: string) {
  return DIFFICULTIES[platform].includes(difficulty);
}

export function getDifficultyScore(platform: ProblemPlatform, difficulty: string) {
  if (platform === "PROGRAMMERS") return Number(difficulty.replace("LV_", ""));
  if (platform === "LEETCODE") return ({ EASY: 1, MEDIUM: 3, HARD: 5 } as Record<string, number>)[difficulty];
  const [tier, rank] = difficulty.split("_");
  const base: Record<string, number> = { BRONZE: 0, SILVER: 2, GOLD: 3, PLATINUM: 4, DIAMOND: 5, RUBY: 6 };
  return base[tier] + (6 - Number(rank)) / 10;
}
