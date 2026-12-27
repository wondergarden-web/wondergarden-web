import type { AlgorithmType } from "@/types/study";

/** 서버에 저장되는 알고리즘 유형과 화면에 보여 줄 이름 */
export const ALGORITHM_LABELS: Record<AlgorithmType, string> = {
  IMPLEMENTATION: "구현",
  STRING: "문자열",
  SORTING: "정렬",
  GREEDY: "그리디",
  DP: "DP",
  BFS: "BFS",
  DFS: "DFS",
  GRAPH: "그래프",
  BINARY_SEARCH: "이분 탐색",
  TWO_POINTERS: "투 포인터",
  BACKTRACKING: "백트래킹",
  MATH: "수학",
  ETC: "기타",
};
