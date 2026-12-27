"use client";

import { useMemo, useRef } from "react";
import type { Design } from "@/features/design/design";
import { GardenCanvas } from "./garden-canvas";
import { GARDEN_THEMES } from "./garden-theme";
import { FLOWER_COLORS } from "./palette";
import type { GardenScene } from "./renderer";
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
const TALL = [
  { x: 0.3, y: 0.76, share: 0.13 },
  { x: 0.86, y: 0.88, share: 0.13 },
  { x: 0.98, y: 0.6, share: 0.04 },
];

// 디자인마다 첫 화면에 쓸 세 가지 색
const HERO_COLORS: Record<Design, number[]> = { base: [0, 4, 2], note: [0, 1, 2], bush: [0, 1, 2] };

export function GardenHero({ design }: { design: Design }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(hostRef);
  const isWide = !size || size.width >= 900;
  const spots = isWide ? WIDE[design] : TALL;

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
    };
  }, [size, spots, isWide, design]);
  const shares = useMemo(() => spots.map((spot) => spot.share), [spots]);

  return (
    <div ref={hostRef} className="absolute inset-0">
      <GardenCanvas scene={scene} shares={shares} label="성을 둘러싸고 피어난 꽃밭" />
    </div>
  );
}
