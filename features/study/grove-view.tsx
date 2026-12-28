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
const VIEW_WIDTH = 720;
const INSETS: Insets = { left: 0, right: 0, top: 110, bottom: 110, isGrid: true };
/** 한 문제로 느는 넓이는 아주 작아서, 자라는 곳이 눈에 보일 만큼 키워 보여 줍니다. */
const VISIBLE_GROWTH = 0.045;
const GROW_DELAY_MS = 500;

type GroveViewProps = {
  map: GroveMap;
  /** 한 문제를 더 기록한 뒤의 모습 */
  isGrown: boolean;
  /** 가로세로 비율 */
  className: string;
};

/** 지도에서 내 성 둘레만 크게 보여 줍니다. isGrown이 되면 지금 모습에서 숲이 번집니다. */
export function GroveView({ map, isGrown, className }: GroveViewProps) {
  const { design, month, members, myIndex } = map;
  const hostRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(hostRef);
  const [isGrowing, setIsGrowing] = useState(false);

  // 지금 모습을 먼저 보여 준 뒤에 자라게 합니다.
  useEffect(() => {
    const timer = window.setTimeout(() => setIsGrowing(isGrown), GROW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [isGrown]);

  const shares = useMemo(
    () =>
      members.map((member, i) => {
        const share = member.shares.at(-1) ?? 0;
        return isGrowing && i === myIndex ? share + VISIBLE_GROWTH : share;
      }),
    [members, myIndex, isGrowing],
  );

  const castle = placeMembers(members.length, { ...MAP, ...INSETS })[myIndex];
  const scale = size ? size.width / VIEW_WIDTH : 1;
  const viewHeight = size ? size.height / scale : MAP.height;
  const left = clamp(castle.x - VIEW_WIDTH / 2, 0, MAP.width - VIEW_WIDTH);
  const top = clamp(castle.y - viewHeight / 2, 0, MAP.height - viewHeight);

  return (
    <div ref={hostRef} className={`grove ${className}`} aria-hidden>
      <div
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
          instant={!isGrowing}
        />
      </div>
    </div>
  );
}
