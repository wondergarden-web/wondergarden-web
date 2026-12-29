import { useEffect, useMemo, useState } from "react";
import { isJustSwitched } from "@/features/design/switch-time";
import { clamp } from "./color";
import type { FlowerColor } from "./palette";
import { prefersCalm } from "./prefers-calm";

export type StageMember = FlowerColor & {
  id: string;
  name: string;
  /** 1일부터 오늘까지, 날짜별 누적 점유율(0~1) */
  shares: number[];
};

/** 다시 볼 때 하루가 넘어가는 간격(ms). 날이 적으면 천천히 넘깁니다. */
const DAY_MS = { min: 110, max: 300, total: 3200 };
/** 주기에 도착하면 출렁이는 모습이 보이도록 잠깐 멈춥니다. */
const STOP_MS = 650;

/**
 * 1일부터 오늘까지의 날짜를 하루씩 옮기며, 그날의 점유율을 돌려줍니다.
 * 주기가 끝나는 날(marks)과 오늘에 도착하면 beat가 하나 늘고, 그때 숲이 출렁입니다.
 */
export function useSeason(members: StageMember[], today: number, marks: number[]) {
  const [day, setDay] = useState(today);
  const [isPlaying, setIsPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  const isStop = (date: number) => date === today || marks.includes(date);

  /** 날짜를 옮깁니다. 앞으로 가면서 주기를 지나면 한 번 출렁입니다. */
  function goTo(next: number) {
    for (let date = day + 1; date <= next; date++) {
      if (!isStop(date)) continue;
      setBeat((prev) => prev + 1);
      break;
    }
    setDay(next);
  }

  // 처음 들어오면 1일부터 오늘까지 한 번 피어납니다. 디자인만 바꿨을 때는 되풀이하지 않습니다.
  useEffect(() => {
    if (today > 1 && !prefersCalm() && !isJustSwitched()) {
      setDay(1);
      setIsPlaying(true);
    }
  }, [today]);

  useEffect(() => {
    if (!isPlaying) return;
    if (day >= today) {
      setIsPlaying(false);
      return;
    }
    const pace = clamp(DAY_MS.total / (today - 1), DAY_MS.min, DAY_MS.max);
    const timer = window.setTimeout(() => goTo(day + 1), isStop(day) ? STOP_MS : pace);
    return () => window.clearTimeout(timer);
    // goTo와 isStop은 매번 새로 만들어지지만 day가 같으면 하는 일이 같습니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, day, today]);

  const shares = useMemo(() => members.map((m) => m.shares[day - 1] ?? 0), [members, day]);
  return {
    day,
    beat,
    shares,
    isPlaying,
    play: () => {
      setDay(1);
      setIsPlaying(true);
    },
    moveTo: (next: number) => {
      setIsPlaying(false);
      goTo(clamp(Math.round(next), 1, today));
    },
  };
}

export type Season = ReturnType<typeof useSeason>;
