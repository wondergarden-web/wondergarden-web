"use client";

import { useMemo, useRef } from "react";
import type { Design } from "@/features/design/design";
import { GardenCanvas } from "./garden-canvas";
import { GARDEN_THEMES } from "./garden-theme";
import { FLOWER_COLORS } from "./palette";
import { MemberMark } from "./member-mark";
import { PetalBurst } from "./petal-burst";
import { prefersCalm } from "./prefers-calm";
import { castleBaseline, type GardenScene } from "./renderer";
import { useElementSize } from "./use-element-size";

// 첫 화면 장식용 꽃밭입니다. 실제 멤버와는 관계가 없습니다.
type Spot = { x: number; y: number; share: number };
const WIDE: Record<Design, Spot[]> = {
  base: [
    { x: 0.55, y: 0.4, share: 0.12 },
    { x: 0.86, y: 0.48, share: 0.1 },
    { x: 0.64, y: 0.82, share: 0.1 },
  ],
  note: [
    { x: 0.52, y: 0.42, share: 0.15 },
    { x: 0.82, y: 0.36, share: 0.12 },
    { x: 0.69, y: 0.8, share: 0.11 },
  ],
  bush: [
    { x: 0.18, y: 0.56, share: 0.16 },
    { x: 0.46, y: 0.4, share: 0.13 },
    { x: 0.42, y: 0.82, share: 0.11 },
  ],
};
// 문제를 눌러 키워 볼 때 자라는 정원. 아래의 막대에 가리지 않게 세 번째 자리를 조금 올립니다.
const ME = 2;
const PLAY_START = 0.05;
const PLAY_GROWTH = 0.05;
const PLAY_Y: Record<Design, number> = { base: 0.7, note: 0.72, bush: 0.7 };
const PLAY_TALL = [
  { x: 0.06, y: 0.66, share: 0.1 },
  { x: 0.95, y: 0.68, share: 0.1 },
  { x: 0.5, y: 0.75, share: PLAY_START },
];
const TALL = [
  { x: 0.3, y: 0.76, share: 0.13 },
  { x: 0.86, y: 0.88, share: 0.13 },
  { x: 0.98, y: 0.6, share: 0.04 },
];

const LABEL: Record<Design, string> = {
  base: "sign rounded-xl px-3.5 py-1",
  note: "sticker-text text-[1.25rem]",
  bush: "surface rounded-md px-3.5 py-1 shadow-float",
};

// 디자인마다 첫 화면에 쓸 세 가지 색
const HERO_COLORS: Record<Design, number[]> = { base: [0, 4, 2], note: [0, 1, 2], bush: [0, 1, 2] };

type GardenHeroProps = {
  design: Design;
  /** 눌러서 키워 보기. solved는 누른 문제 수, cheers는 꽃잎을 터뜨린 횟수입니다. */
  play?: { solved: number; cheers: number };
};

export function GardenHero({ design, play }: GardenHeroProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(hostRef);
  const isWide = !size || size.width >= 900;
  const isPlayable = play !== undefined;
  const solved = play?.solved ?? 0;
  const spots = useMemo(() => {
    if (!isPlayable) return isWide ? WIDE[design] : TALL;
    if (!isWide) return PLAY_TALL;
    return WIDE[design].map((spot, i) =>
      i === ME ? { ...spot, y: PLAY_Y[design], share: PLAY_START } : spot,
    );
  }, [isPlayable, isWide, design]);

  const scene = useMemo<GardenScene | null>(() => {
    if (!size) return null;
    return {
      ...size,
      pixelRatio: Math.min(2, window.devicePixelRatio || 1),
      members: spots.map((spot, i) => ({
        ...FLOWER_COLORS[design][HERO_COLORS[design][i]],
        x: spot.x * size.width,
        y: spot.y * size.height,
      })),
      castleScale: isWide ? 1.25 : 0.8,
      clear: null,
      theme: GARDEN_THEMES[design],
      isCalm: prefersCalm(),
    };
  }, [size, spots, isWide, design]);
  const shares = useMemo(
    () => spots.map(({ share }, i) => (i === ME ? share + solved * PLAY_GROWTH : share)),
    [spots, solved],
  );
  const me = scene?.members[ME];
  const base = me ? castleBaseline(me.y, scene.castleScale) : 0;
  const percent = `${Math.round(shares[ME] * 100)}%`;

  return (
    <div ref={hostRef} className="absolute inset-0">
      <GardenCanvas
        scene={scene}
        shares={shares}
        pulse={play?.cheers}
        label="성을 둘러싸고 피어난 꽃밭"
      />
      {play && me && (
        <div aria-hidden className="pointer-events-none">
          <PetalBurst
            count={play.cheers}
            color={me.deep}
            x={me.x}
            y={base - 70 * scene.castleScale}
          />
          <p
            className={`absolute flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap ${LABEL[design]}`}
            style={{ left: me.x, top: base + 8 }}
          >
            <MemberMark color={me} />
            <b>나</b>
            <span key={percent} className="inline-block boing tabular-nums">
              {percent}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
