import { useEffect, useMemo, useState } from "react";
import type { FlowerColor } from "./palette";

export type StageMember = FlowerColor & {
  id: string;
  name: string;
  /** 1일부터 오늘까지, 날짜별 누적 점유율(0~1) */
  shares: number[];
};

const INTRO_MS = 6000;

// 날짜 사이는 이어서 자라는 것처럼 보간합니다.
function shareAt(shares: number[], day: number) {
  const index = Math.floor(day) - 1;
  const from = shares[index] ?? 0;
  const to = shares[index + 1] ?? from;
  return from + (to - from) * (day - Math.floor(day));
}

/** 1일부터 오늘까지의 날짜를 움직이며, 그날의 점유율을 돌려줍니다. */
export function useSeason(members: StageMember[], today: number) {
  const [day, setDay] = useState(today);
  const [isPlaying, setIsPlaying] = useState(false);

  // 처음 들어오면 1일부터 오늘까지 한 번 피어납니다.
  useEffect(() => {
    const prefersStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (today > 1 && !prefersStill) setIsPlaying(true);
  }, [today]);

  useEffect(() => {
    if (!isPlaying) return;
    const startedAt = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, now - startedAt) / INTRO_MS);
      setDay(1 + (today - 1) * progress);
      if (progress < 1) frame = requestAnimationFrame(step);
      else setIsPlaying(false);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, today]);

  const shares = useMemo(() => members.map((m) => shareAt(m.shares, day)), [members, day]);
  return {
    day,
    shares,
    isPlaying,
    play: () => setIsPlaying(true),
    moveTo: (next: number) => {
      setIsPlaying(false);
      setDay(next);
    },
  };
}

export type Season = ReturnType<typeof useSeason>;
