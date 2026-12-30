import { cookies } from "next/headers";
import { createRandom } from "@/features/garden/random";
import { fillRules, createDraft } from "@/features/onboarding/room-draft";
import type { DayPlan } from "@/features/study/day-plan";
import { addDays, daysBetween, daysInMonth, toKstDate } from "@/features/study/date";
import { toMilestones } from "@/features/study/period";
import type { AlgorithmType, Member, Problem, Study, StudyRecord } from "@/types/study";
import { PREVIEW_COOKIE } from "./preview-cookie";

type PreviewStore = {
  study: Study;
  members: Member[];
  problems: Problem[];
  records: StudyRecord[];
  /** 멤버 id → 그 멤버가 옮긴 날짜 */
  plans: Record<string, DayPlan>;
};

/** 미리보기는 개발 서버(npm run dev)에서만 켤 수 있습니다. */
export function isPreviewAllowed() {
  return process.env.NODE_ENV === "development";
}

/** 미리보기 중이면 예시 멤버의 id, 아니면 null입니다. */
export async function getPreviewUserId() {
  if (!isPreviewAllowed()) return null;
  const role = (await cookies()).get(PREVIEW_COOKIE)?.value;
  if (!role) return null;
  return role === "admin" ? ADMIN_ID : MEMBER_ID;
}

const STUDY_ID = "preview";
const ADMIN_ID = "1";
const MEMBER_ID = "3";
const MEMBERS = [
  { id: ADMIN_ID, name: "지원", color: undefined, diligence: 0.95 },
  { id: "2", name: "윤지", color: "#D8C4F1", diligence: 0.8 },
  { id: MEMBER_ID, name: "서연", color: "#BFD7F2", diligence: 0.65 },
  { id: "4", name: "현우", color: "#FFE5A5", diligence: 0.4 },
];
/** 백준 문제 번호, 이름, 유형. 한 달(31일 × 2문제) 동안 겹치지 않을 만큼 둡니다. */
const PROBLEMS: [number, string, AlgorithmType][] = [
  [2178, "미로 탐색", "BFS"],
  [11053, "가장 긴 증가하는 부분 수열", "DP"],
  [7576, "토마토", "BFS"],
  [1912, "연속합", "DP"],
  [1931, "회의실 배정", "GREEDY"],
  [1697, "숨바꼭질", "BFS"],
  [2667, "단지번호붙이기", "DFS"],
  [1920, "수 찾기", "BINARY_SEARCH"],
  [1874, "스택 수열", "IMPLEMENTATION"],
  [9663, "N-Queen", "BACKTRACKING"],
  [1260, "DFS와 BFS", "DFS"],
  [1012, "유기농 배추", "DFS"],
  [2606, "바이러스", "DFS"],
  [1003, "피보나치 함수", "DP"],
  [1463, "1로 만들기", "DP"],
  [2579, "계단 오르기", "DP"],
  [1149, "RGB거리", "DP"],
  [11726, "2×n 타일링", "DP"],
  [1932, "정수 삼각형", "DP"],
  [2156, "포도주 시식", "DP"],
  [10844, "쉬운 계단 수", "DP"],
  [9251, "LCS", "DP"],
  [12865, "평범한 배낭", "DP"],
  [11047, "동전 0", "GREEDY"],
  [11399, "ATM", "GREEDY"],
  [1541, "잃어버린 괄호", "GREEDY"],
  [13305, "주유소", "GREEDY"],
  [1654, "랜선 자르기", "BINARY_SEARCH"],
  [2805, "나무 자르기", "BINARY_SEARCH"],
  [2110, "공유기 설치", "BINARY_SEARCH"],
  [10816, "숫자 카드 2", "BINARY_SEARCH"],
  [10828, "스택", "IMPLEMENTATION"],
  [10845, "큐", "IMPLEMENTATION"],
  [10866, "덱", "IMPLEMENTATION"],
  [9012, "괄호", "STRING"],
  [10773, "제로", "IMPLEMENTATION"],
  [2164, "카드2", "IMPLEMENTATION"],
  [11866, "요세푸스 문제 0", "IMPLEMENTATION"],
  [1966, "프린터 큐", "IMPLEMENTATION"],
  [15649, "N과 M (1)", "BACKTRACKING"],
  [14888, "연산자 끼워넣기", "BACKTRACKING"],
  [14889, "스타트와 링크", "BACKTRACKING"],
  [2580, "스도쿠", "BACKTRACKING"],
  [1987, "알파벳", "BACKTRACKING"],
  [14502, "연구소", "BFS"],
  [2206, "벽 부수고 이동하기", "BFS"],
  [7562, "나이트의 이동", "BFS"],
  [5014, "스타트링크", "BFS"],
  [11724, "연결 요소의 개수", "GRAPH"],
  [1753, "최단경로", "GRAPH"],
  [1916, "최소비용 구하기", "GRAPH"],
  [11404, "플로이드", "GRAPH"],
  [1197, "최소 스패닝 트리", "GRAPH"],
  [1717, "집합의 표현", "GRAPH"],
  [2252, "줄 세우기", "GRAPH"],
  [1991, "트리 순회", "GRAPH"],
  [11725, "트리의 부모 찾기", "GRAPH"],
  [1927, "최소 힙", "IMPLEMENTATION"],
  [2751, "수 정렬하기 2", "SORTING"],
  [11650, "좌표 정렬하기", "SORTING"],
  [1181, "단어 정렬", "SORTING"],
  [1157, "단어 공부", "STRING"],
  [1806, "부분합", "TWO_POINTERS"],
  [2003, "수들의 합 2", "TWO_POINTERS"],
  [1929, "소수 구하기", "MATH"],
];
const LEVELS: StudyRecord["studyLevel"][] = [
  "MASTERED",
  "LOW_CONFIDENCE",
  "AI_HELP",
  "MASTERED",
  "NEED_MORE_PRACTICE",
];

function weeklyEnds(firstDay: string, lastDay: string) {
  const ends: string[] = [];
  for (let end = lastDay; end >= firstDay; end = addDays(end, -7)) ends.unshift(end);
  return ends;
}

function createStore(): PreviewStore {
  const random = createRandom(7);
  const today = toKstDate(new Date());
  const firstDay = `${today.slice(0, 8)}01`;
  const lastDay = `${today.slice(0, 8)}${daysInMonth(today)}`;
  const name = "코딩의 숲";
  // 7일씩 나누고, 날마다 공통 문제가 두 개씩 있습니다. 월말에도 마지막 주기가 7일이 되도록 뒤에서부터 나눕니다.
  let start = firstDay;
  const periods = weeklyEnds(firstDay, lastDay).map((endDate) => {
    const days = daysBetween(start, endDate) + 1;
    start = addDays(endDate, 1);
    return { endDate, targetCount: days * 3, commonCount: days * 2 };
  });
  const problems: Problem[] = [];
  const records: StudyRecord[] = [];

  for (let date = firstDay, i = 0; date <= lastDay; date = addDays(date, 1)) {
    for (let order = 0; order < 2; order++, i++) {
      const [number, title, type] = PROBLEMS[i % PROBLEMS.length];
      const url = `https://www.acmicpc.net/problem/${number}`;
      const id = `p${i}`;
      problems.push({
        id,
        title,
        url,
        normalizedUrl: url,
        algorithmTypes: [type],
        isCommon: true,
        createdBy: ADMIN_ID,
        date,
      });
      for (const member of MEMBERS) {
        // 오늘은 서연이 한 문제만 푼 상태로 두어 직접 기록해 볼 수 있게 합니다.
        const isSolved =
          date > today ? false : date === today ? order === 0 : random() < member.diligence;
        if (!isSolved) continue;
        records.push({
          id: `r${records.length}`,
          memberId: member.id,
          problemId: id,
          studyLevel: LEVELS[Math.floor(random() * LEVELS.length)],
          recordedAt: `${date}T03:00:00.000Z`,
          isRetry: false,
        });
      }
    }
  }

  return {
    study: {
      id: STUDY_ID,
      name,
      rules: fillRules({
        ...createDraft(firstDay),
        name,
        startDate: firstDay,
        endDate: lastDay,
        periods,
      }),
      startDate: firstDay,
      finalGoalDate: lastDay,
      milestones: toMilestones(periods),
      maxMembers: 5,
      retryIntervalDays: 3,
      dailyProblemCount: 2,
      weeklyProblemCount: 10,
      status: "ACTIVE",
    },
    members: MEMBERS.map(({ id, name, color }) => ({
      githubId: id,
      githubLogin: `preview-${id}`,
      studyId: STUDY_ID,
      displayName: name,
      role: id === ADMIN_ID ? "ADMIN" : "MEMBER",
      status: "ACTIVE",
      color,
      joinedAt: `${firstDay}T00:00:00.000Z`,
    })),
    problems,
    records,
    plans: {},
  };
}

// 개발 서버가 파일을 다시 읽어도 기록이 남도록 전역에 둡니다. 서버를 끄면 처음으로 돌아갑니다.
const holder = globalThis as typeof globalThis & { previewStore?: PreviewStore };

export function getPreviewStore(): PreviewStore {
  return (holder.previewStore ??= createStore());
}
