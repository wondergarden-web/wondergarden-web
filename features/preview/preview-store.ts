import { cookies } from "next/headers";
import { createRandom } from "@/features/garden/random";
import { fillRules, createDraft } from "@/features/onboarding/room-draft";
import type { DayPlan } from "@/features/study/day-plan";
import { addDays, daysInMonth, toKstDate } from "@/features/study/date";
import { toMilestones } from "@/features/study/period";
import type { Member, Problem, Study, StudyRecord } from "@/types/study";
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

/** 미리보기 중이면 예시 멤버의 id와 데이터, 아니면 null입니다. */
export async function getPreview() {
  if (!isPreviewAllowed()) return null;
  const role = (await cookies()).get(PREVIEW_COOKIE)?.value;
  if (!role) return null;
  const isEmpty = role === "empty";
  const store = (holder.previewStores ??= [createStore(), createEmptyStore()])[isEmpty ? 1 : 0];
  return { userId: role === "admin" ? ADMIN_ID : MEMBER_ID, store };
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
const TITLES = [
  ["미로 탐색", "BFS"],
  ["가장 긴 증가하는 부분 수열", "DP"],
  ["토마토", "BFS"],
  ["연속합", "DP"],
  ["회의실 배정", "GREEDY"],
  ["숨바꼭질", "BFS"],
  ["단지번호붙이기", "DFS"],
  ["수 찾기", "BINARY_SEARCH"],
  ["스택 수열", "IMPLEMENTATION"],
  ["N-Queen", "BACKTRACKING"],
];
const LEVELS: StudyRecord["studyLevel"][] = [
  "MASTERED",
  "LOW_CONFIDENCE",
  "AI_HELP",
  "MASTERED",
  "NEED_MORE_PRACTICE",
];

function createStore(): PreviewStore {
  const random = createRandom(7);
  const today = toKstDate(new Date());
  const firstDay = `${today.slice(0, 8)}01`;
  const lastDay = `${today.slice(0, 8)}${daysInMonth(today)}`;
  const name = "코딩의 숲";
  // 예시 문제가 하루에 두 개씩이라 공통 문제 목표를 그보다 조금 많게 둡니다.
  const month = firstDay.slice(0, 8);
  const periods = [`${month}10`, `${month}20`, lastDay].map((endDate) => ({
    endDate,
    targetCount: 40,
    commonCount: 24,
  }));
  const problems: Problem[] = [];
  const records: StudyRecord[] = [];

  for (let date = firstDay, i = 0; date <= lastDay; date = addDays(date, 1)) {
    for (let order = 0; order < 2; order++, i++) {
      const [title, type] = TITLES[i % TITLES.length];
      const url = `https://www.acmicpc.net/problem/${1000 + i}`;
      const id = `p${i}`;
      problems.push({
        id,
        title,
        url,
        normalizedUrl: url,
        algorithmTypes: [type as Problem["algorithmTypes"][number]],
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
/** 아직 문제가 하나도 없는 스터디 */
function createEmptyStore(): PreviewStore {
  return { ...createStore(), problems: [], records: [] };
}

const holder = globalThis as typeof globalThis & { previewStores?: PreviewStore[] };
