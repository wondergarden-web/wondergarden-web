"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { clamp } from "@/features/garden/color";
import { GardenMap, type Insets } from "@/features/garden/garden-map";
import { placeMembers } from "@/features/garden/layout";
import { useElementSize } from "@/features/garden/use-element-size";
import type { GroveMap } from "./grove";

// 메인 화면과 같은 지도를 이 크기로 그린 뒤, 내 성 둘레만 잘라 보여 줍니다.
const MAP = { width: 1100, height: 760 };
/** 성이 가운데쯤 오고 내 숲이 다 보이는 폭 */
const VIEW_WIDTH = 600;
const INSETS: Insets = { left: 0, right: 0, top: 110, bottom: 110, isGrid: true };
/** 한 문제로 느는 넓이는 아주 작아서, 자라는 곳이 눈에 보일 만큼 키워 보여 줍니다. */
const VISIBLE_GROWTH = 0.07;
const GROW_DELAY_MS = 350;

type GroveViewProps = {
  map: GroveMap;
  /** 한 문제를 더 기록한 뒤의 모습 */
  isGrown: boolean;
  /** 값이 커질 때마다 다 자란 숲이 제자리에서 한 번 더 튕깁니다. */
  nudge?: number;
  /** 왼쪽 위에 붙이는 짧은 이름 */
  tag: string;
  /** 이번 달에 푼 문제 수가 어떻게 바뀌는지 */
  count?: { from: number; to: number };
  /** 그림 아래의 설명 */
  text: string;
  /** 가로세로 비율 */
  className: string;
};

/** 지도에서 내 성 둘레만 크게 보여 줍니다. isGrown이 되면 지금 모습에서 숲이 뽀잉 번집니다. */
export function GroveView({
  map,
  isGrown,
  nudge = 0,
  tag,
  count,
  text,
  className,
}: GroveViewProps) {
  const { design, month, members, myIndex } = map;
  const hostRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(hostRef);
  const [isGrowing, setIsGrowing] = useState(false);
  const [round, setRound] = useState(0);

  // 지금 모습을 먼저 보여 준 뒤에 자라게 합니다.
  useEffect(() => {
    setIsGrowing(false);
    const timer = window.setTimeout(() => setIsGrowing(isGrown), GROW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [isGrown, round]);

  const shares = useMemo(
    () =>
      members.map((member, i) => {
        const share = member.shares.at(-1) ?? 0;
        return isGrowing && i === myIndex ? share + VISIBLE_GROWTH : share;
      }),
    [members, myIndex, isGrowing],
  );

  const pulse = isGrowing ? round + 1 + nudge : 0;
  const castle = placeMembers(members.length, { ...MAP, ...INSETS })[myIndex];
  const scale = size ? size.width / VIEW_WIDTH : 1;
  const viewHeight = size ? size.height / scale : MAP.height;
  const left = clamp(castle.x - VIEW_WIDTH / 2, 0, MAP.width - VIEW_WIDTH);
  const top = clamp(castle.y - viewHeight / 2, 0, MAP.height - viewHeight);

  return (
    <figure>
      <div ref={hostRef} className={`grove ${className}`}>
        <div
          aria-hidden
          className="absolute top-0 left-0 origin-top-left"
          style={{ ...MAP, transform: `scale(${scale}) translate(${-left}px, ${-top}px)` }}
        >
          <GardenMap
            design={design}
            members={members}
            shares={shares}
            title={`${month}월의 내 숲`}
            insets={() => INSETS}
            onlyCastle={myIndex}
            onlyBounce={myIndex}
            instant={!isGrowing}
            pulse={pulse}
            cheer={{ memberId: members[myIndex].id, count: pulse }}
          />
        </div>
        <span className="absolute top-3 left-3 rounded-full bg-primary px-3.5 py-1 text-small font-bold text-on-primary">
          {tag}
        </span>
        <button
          type="button"
          aria-label="자라는 모습 다시 보기"
          onClick={() => setRound((prev) => prev + 1)}
          className="absolute top-2 right-2 grid size-11 place-items-center rounded-full surface shadow-float hover:bg-soft"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M19 12a7 7 0 1 1-2.2-5.1M19.5 3.5v4.5H15" />
          </svg>
        </button>
        {count && (
          <p
            aria-hidden
            className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-baseline gap-2 rounded-full surface px-5 py-1.5 font-bold whitespace-nowrap tabular-nums shadow-float"
          >
            <span className="text-small text-muted">이번 달</span>
            <span key={pulse} className="inline-block boing text-[1.375rem]">
              {isGrowing ? count.to : count.from}
            </span>
            문제
          </p>
        )}
      </div>
      <figcaption role="status" className="mt-3 text-center font-bold">
        {text}
      </figcaption>
    </figure>
  );
}
