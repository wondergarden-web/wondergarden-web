import { useEffect, useMemo, useState } from "react";
import type { FlowerColor } from "./palette";

export type StageMember = FlowerColor & {
  id: string;
  name: string;
  /** 1일부터 오늘까지, 날짜별 누적 점유율(0~1) */
  shares: number[];
  /** 내일부터 이달 마지막 날까지, 매일 목표만큼 풀었을 때의 점유율 */
  expected: number[];
};

/** 이달 전체가 번지는 데 걸리는 시간. 며칠만 재생하면 그만큼만 걸립니다. */
const MONTH_MS = 6000;
const MIN_MS = 900;

type Play = { from: number; to: number };

// 날짜 사이는 이어서 자라는 것처럼 보간합니다.
function shareAt({ shares, expected }: StageMember, day: number) {
  const at = (index: number) =>
    index < shares.length ? shares[index] : expected[index - shares.length];
  const index = Math.floor(day) - 1;
  const from = at(index) ?? 0;
  const to = at(index + 1) ?? from;
  return from + (to - from) * (day - Math.floor(day));
}

/**
 * 1일부터 이달 마지막 날까지의 날짜를 움직이며, 그날의 점유율을 돌려줍니다.
 * 처음에는 오늘 모습이고, 전에 본 날이 있으면 그날부터 오늘까지 늘어난 만큼만 번집니다.
 */
export function useSeason(members: StageMember[], today: number, storageKey: string) {
  const lastDay = today + (members[0]?.expected.length ?? 0);
  const [day, setDay] = useState(today);
  const [play, setPlay] = useState<Play | null>(null);

  useEffect(() => {
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      const seen = Number(localStorage.getItem(storageKey));
      localStorage.setItem(storageKey, String(today));
      if (seen > 0 && seen < today && !isStill) setPlay({ from: seen, to: today });
    } catch {
      // 저장소를 쓸 수 없는 브라우저에서는 오늘 모습만 보여 줍니다.
    }
  }, [today, storageKey]);

  useEffect(() => {
    if (!play) return;
    const { from, to } = play;
    const duration = Math.max(MIN_MS, (MONTH_MS * (to - from)) / lastDay);
    const startedAt = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, now - startedAt) / duration);
      setDay(from + (to - from) * progress);
      if (progress < 1) frame = requestAnimationFrame(step);
      else setPlay(null);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [play, lastDay]);

  const shares = useMemo(() => members.map((m) => shareAt(m, day)), [members, day]);
  return {
    day,
    lastDay,
    shares,
    isPlaying: play !== null,
    play: () => setPlay({ from: 1, to: lastDay }),
    moveTo: (next: number) => {
      setPlay(null);
      setDay(next);
    },
  };
}

export type Season = ReturnType<typeof useSeason>;
