"use client";

import { useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import type { Design } from "@/features/design/design";
import { Basket } from "./basket";
import { clamp } from "./color";
import { GardenCanvas } from "./garden-canvas";
import { GARDEN_THEMES } from "./garden-theme";
import { FLOWER_COLORS, type FlowerColor } from "./palette";
import { markColors, MemberMark } from "./member-mark";
import { PetalBurst } from "./petal-burst";
import { prefersCalm } from "./prefers-calm";
import { pushApart, type Places } from "./push";
import { castleBaseline, type GardenScene } from "./renderer";
import { WateringCan } from "./watering-can";
import { useElementSize } from "./use-element-size";

// 첫 화면 장식용 꽃밭입니다. 실제 멤버와는 관계가 없습니다.
type Spot = { x: number; y: number; share: number };
const WIDE: Record<Design, Spot[]> = {
  base: [
    { x: 0.55, y: 0.4, share: 0.15 },
    { x: 0.86, y: 0.48, share: 0.12 },
    { x: 0.7, y: 0.82, share: 0.06 },
  ],
  note: [
    { x: 0.52, y: 0.42, share: 0.15 },
    { x: 0.82, y: 0.36, share: 0.12 },
    { x: 0.69, y: 0.8, share: 0.11 },
  ],
  bush: [
    { x: 0.18, y: 0.56, share: 0.16 },
    { x: 0.46, y: 0.4, share: 0.13 },
    { x: 0.33, y: 0.82, share: 0.11 },
  ],
};
/** 첫 화면에서 "나"로 보여 주는 정원의 순서 */
export const ME = 2;
/**
 * 한 번 누를 때마다 느는 넓이. 처음 모습(WIDE, TALL)은 디자인에서 정한 첫 화면이고, 거기서 더 넓어지기만 합니다.
 * 보여 주기 위한 예시라서 실제 정원이 자라는 계산과는 다릅니다.
 */
const PLAY_GROWTH = 0.03;

function playShares(spots: Spot[], steps?: number[]) {
  return spots.map(({ share }, i) => Math.max(0, share + (steps?.[i] ?? 0) * PLAY_GROWTH));
}

/** 정원 하나를 화면을 다 채울 때까지 넓힙니다. amount가 음수면 1%까지 줄입니다. 나머지 정원의 점유율은 줄지 않고, 땅이 겹치면 큰 쪽의 색이 덮습니다. */
export function growGarden(design: Design, steps: number[], index: number, amount: number) {
  const stepOf = (share: number) => (share - WIDE[design][index].share) / PLAY_GROWTH;
  return steps.map((step, i) =>
    i === index ? clamp(step + amount, stepOf(0.01), stepOf(1)) : step,
  );
}

/** 넓은 정원부터 늘어놓은 순서. 넓이가 같으면 내가 앞섭니다. */
export function rankGardens(design: Design, steps: number[]) {
  const shares = playShares(WIDE[design], steps);
  return shares
    .map((_, i) => i)
    .sort((a, b) => shares[b] - shares[a] || Number(b === ME) - Number(a === ME));
}

// 세 번째 자리는 아래 막대에 가리지 않게 올립니다.
const PLAY_Y: Record<Design, number> = { base: 0.7, note: 0.67, bush: 0.63 };
/** 폰에서의 자리. 넓이는 넓은 화면과 같습니다. */
const PLAY_TALL = [
  { x: 0.23, y: 0.48 },
  { x: 0.77, y: 0.5 },
  { x: 0.5, y: 0.68 },
];
const TALL = [
  { x: 0.3, y: 0.76, share: 0.13 },
  { x: 0.86, y: 0.88, share: 0.13 },
  { x: 0.98, y: 0.6, share: 0.04 },
];

/** 왼쪽에 놓인 로그인 판의 자리와 폭 (features/landing/login-hero.tsx) */
const LEFT_PANEL: Partial<Record<Design, { left: number; width: number }>> = {
  base: { left: 0.06, width: 528 },
  note: { left: 0.04, width: 496 },
};
/** 산타 디자인은 로그인 판이 오른쪽에 있습니다. */
const RIGHT_PANEL = { right: 0.04, width: 480 };
/** 성을 누를 수 있는 넓이. 성의 배율이 1일 때의 가로와 세로입니다. */
const CASTLE_AREA = [110, 140];
// 게임을 시작하면 바구니가 성에서 나와 아래에 섭니다. 경쟁자는 양옆 줄에, 나는 가운데 줄에 섭니다.
const LANE = [-1, 1, 0];
const LANE_GAP = 200;
/** 맨 아래의 조종판이 차지하는 높이 */
const CONTROL_HEIGHT = 164;

const LABEL: Record<Design, string> = {
  base: "sign rounded-xl px-3.5 py-1",
  note: "sticker-text text-[1.25rem]",
  bush: "surface rounded-md px-3.5 py-1 shadow-float",
};

// 디자인마다 첫 화면에 쓸 세 가지 색
const HERO_COLORS: Record<Design, number[]> = { base: [0, 4, 2], note: [0, 1, 2], bush: [0, 1, 2] };

/** 1440x860 화면을 1로 본 배율. 로그인 판(globals.css의 stage-zoom)과 같은 비율로 성도 커지거나 작아집니다. */
function stageScale(width: number, height: number) {
  return clamp(Math.min(width / 1440, height / 860), 0.85, 1.7);
}

/** 첫 화면에 나오는 정원의 색 */
export function heroColor(design: Design, index: number): FlowerColor {
  return FLOWER_COLORS[design][HERO_COLORS[design][index]];
}

/** 받기 게임에 알려 주는 자리와, 바구니를 움직이는 방법. 길이는 모두 px이고 배열은 정원의 순서입니다. */
export type GameStage = {
  /** 바구니의 밑변 가운데가 처음 놓이는 자리. x는 문제가 떨어지는 세 줄의 자리이기도 합니다. */
  homes: { x: number; y: number }[];
  /** 조이스틱과 화살표의 아래 끝 */
  floor: number;
  /** 화면에 맞춘 배율 */
  scale: number;
  colors: FlowerColor[];
  move: (index: number, dx: number, dy: number) => void;
  /** 문제를 받은 바구니를 통통 튀깁니다. */
  bounce: (index: number) => void;
  release: () => void;
};

type GardenHeroProps = {
  design: Design;
  /** 성을 눌러서 키워 보기. 배열은 정원의 순서입니다. */
  play?: {
    /** 자란 만큼. 성을 한 번 누르면 1입니다. */
    steps: number[];
    /** 물뿌리개가 물을 주러 간 횟수 */
    pours: number[];
    /** 물을 받고 자란 횟수. 바뀔 때마다 꽃잎이 터집니다. */
    cheers: number[];
    names: string[];
    onGrow: (index: number) => void;
    onShrink: (index: number) => void;
    /** 게임을 하는 동안에는 성을 누를 수 없습니다. */
    isLocked: boolean;
    /** 게임을 하는 동안 정원 위에 그릴 것 */
    game?: (stage: GameStage) => ReactNode;
  };
};

export function GardenHero({ design, play }: GardenHeroProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(hostRef);
  const basketRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // 1초에 60번 바뀌는 값이라 React를 거치지 않고 바로 옮깁니다.
  function move(index: number, dx: number, dy: number) {
    const basket = basketRefs.current[index];
    if (!basket) return;
    basket.dataset.live = "";
    basket.style.setProperty("--move-x", `${dx}px`);
    basket.style.setProperty("--move-y", `${dy}px`);
  }
  function bounce(index: number) {
    if (prefersCalm()) return;
    basketRefs.current[index]?.firstElementChild?.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.2, 0.78)", offset: 0.25 },
        { transform: "scale(0.9, 1.14)", offset: 0.55 },
        { transform: "scale(1)" },
      ],
      { duration: 380, easing: "ease-out" },
    );
  }
  function release() {
    for (const basket of basketRefs.current) {
      delete basket?.dataset.live;
      basket?.style.removeProperty("--move-x");
      basket?.style.removeProperty("--move-y");
    }
  }
  const isWide = !size || size.width >= 900;
  const stage = size && isWide ? stageScale(size.width, size.height) : 1;
  const isPlayable = play !== undefined;
  const steps = play?.steps;
  const spots = useMemo(() => {
    if (!isPlayable) return isWide ? WIDE[design] : TALL;
    return WIDE[design].map((spot, i) => {
      if (!isWide) return { ...spot, ...PLAY_TALL[i] };
      return i === ME ? { ...spot, y: PLAY_Y[design] } : spot;
    });
  }, [isPlayable, isWide, design]);

  const scene = useMemo<GardenScene | null>(() => {
    if (!size) return null;
    const castleScale = isWide ? 1.25 * stage : 0.8;
    // 창이 좁아도 왼쪽 로그인 판이 성을 가리지 않게 합니다.
    const panel = isWide ? LEFT_PANEL[design] : undefined;
    const clearLeft = panel
      ? panel.left * size.width + panel.width * stage + CASTLE_AREA[0] * 0.7 * castleScale
      : 0;
    return {
      ...size,
      // 성과 덤불이 흐려 보이지 않도록, 배율이 낮은 화면에서도 조금 크게 그린 뒤 줄입니다.
      pixelRatio: clamp(window.devicePixelRatio || 1, design === "base" ? 1.5 : 1, 2),
      members: spots.map((spot, i) => ({
        ...heroColor(design, i),
        x: Math.max(spot.x * size.width, clearLeft),
        y: spot.y * size.height,
      })),
      castleScale,
      clear: null,
      theme: GARDEN_THEMES[design],
      onlyGrown: true,
      isRound: true,
      isCalm: prefersCalm(),
    };
  }, [size, spots, isWide, stage, design]);
  const shares = useMemo(() => playShares(spots, steps), [spots, steps]);
  const places = useMemo<Places>(() => {
    if (!scene) return { castles: [], groves: [] };
    // 로그인 판과, 구석의 나무나 메뉴 버튼에 성이 가려지지 않을 만큼 비워 둡니다.
    const corner = isWide ? 90 * stage : 0;
    const panel = isWide ? LEFT_PANEL[design] : undefined;
    const left = panel ? panel.left * scene.width + panel.width * stage : 0;
    const right =
      isWide && design === "bush"
        ? RIGHT_PANEL.right * scene.width + RIGHT_PANEL.width * stage
        : corner;
    const edges = { left, right, top: corner * 0.6 };
    const homes = scene.members.map(({ x, y }) => ({ x, y }));
    return pushApart(homes, shares, { ...scene, ...edges });
  }, [scene, shares, isWide, stage, design]);
  const labelScale = isWide ? stage : 0.85;
  const me = scene?.members[ME];
  const gap = scene ? Math.min(LANE_GAP * labelScale, scene.width / 2 - 62) : 0;
  const floor = scene ? scene.height - 12 : 0;
  const homes = me
    ? LANE.map((lane) => ({
        x: me.x + lane * gap,
        y: floor - CONTROL_HEIGHT * labelScale,
      }))
    : [];

  return (
    <div ref={hostRef} className="absolute inset-0">
      <GardenCanvas
        scene={scene}
        shares={shares}
        places={places}
        pulse={play?.cheers.reduce((sum, count) => sum + count, 0)}
        label="성을 둘러싸고 피어난 꽃밭"
      />
      {play && scene && me && (
        <>
          {scene.members.map((member, i) => {
            const { castleScale } = scene;
            const [width, height] = [CASTLE_AREA[0] * castleScale, CASTLE_AREA[1] * castleScale];
            const percent = `${Math.round(shares[i] * 100)}%`;
            return (
              // 성이 밀려나면 이름표와 물뿌리개까지 통째로 함께 움직입니다 (garden-canvas.tsx).
              <div
                key={i}
                data-castle={i}
                className="absolute"
                style={{ left: member.x, top: castleBaseline(member.y, castleScale) }}
              >
                <button
                  type="button"
                  aria-label={`${play.names[i]} 정원 키우기, 지금 ${percent}`}
                  disabled={play.isLocked}
                  onClick={() => play.onGrow(i)}
                  className="absolute rounded-3xl"
                  style={{ left: -width / 2, top: -height, width, height }}
                />
                {/* 게임을 하는 동안 내 이름표는 바구니에 가려서 바구니 밑에 대신 적습니다. */}
                <div
                  className={`absolute top-2 left-0 -translate-x-1/2 transition-opacity duration-150 ${play.isLocked && i === ME ? "opacity-0" : ""}`}
                >
                  <div
                    className={`flex items-center gap-2 font-bold whitespace-nowrap ${LABEL[design]}`}
                    style={{ zoom: labelScale, borderColor: member.deep }}
                  >
                    {play.isLocked ? (
                      <MemberMark color={member} />
                    ) : (
                      <StepButton
                        color={member}
                        sign="-"
                        label={`${play.names[i]} 정원 줄이기, 지금 ${percent}`}
                        onClick={() => play.onShrink(i)}
                      />
                    )}
                    <span>
                      {play.names[i]}{" "}
                      <span key={percent} className="inline-block boing tabular-nums">
                        {percent}
                      </span>
                    </span>
                    {!play.isLocked && (
                      <StepButton
                        color={member}
                        sign="+"
                        label={`${play.names[i]} 정원 키우기, 지금 ${percent}`}
                        onClick={() => play.onGrow(i)}
                      />
                    )}
                  </div>
                </div>
                <div aria-hidden className="pointer-events-none">
                  <PetalBurst
                    count={play.cheers[i]}
                    color={member.deep}
                    x={0}
                    y={-70 * castleScale}
                  />
                  <WateringCan
                    count={play.pours[i]}
                    color={member}
                    x={34 * castleScale}
                    y={-176 * castleScale}
                    scale={castleScale}
                  />
                </div>
              </div>
            );
          })}
          {/* 바구니는 문제가 떨어지는 줄에 맞춰야 해서, 성이 밀려나도 처음 자리를 기준으로 놓습니다. */}
          {scene.members.map((member, i) => (
            <div
              key={i}
              className="pointer-events-none absolute"
              style={{ left: member.x, top: castleBaseline(member.y, scene.castleScale) }}
            >
              <span
                ref={(element) => {
                  basketRefs.current[i] = element;
                }}
                aria-hidden
                className="basket-dock absolute top-0 left-0"
                data-docked={play.isLocked || undefined}
                style={
                  {
                    "--dock-x": `${homes[i].x - member.x}px`,
                    "--dock-y": `${homes[i].y - castleBaseline(member.y, scene.castleScale)}px`,
                    "--dock-delay": `${[0, 2, 1][i] * 130}ms`,
                  } as CSSProperties
                }
              >
                <span className="block origin-bottom">
                  <Basket
                    color={member}
                    label={i === ME ? `${play.names[i]} ${Math.round(shares[i] * 100)}%` : ""}
                    scale={labelScale}
                  />
                </span>
              </span>
            </div>
          ))}
          {play.game?.({
            homes,
            floor,
            scale: labelScale,
            colors: scene.members,
            move,
            bounce,
            release,
          })}
        </>
      )}
    </div>
  );
}

type StepButtonProps = {
  color: FlowerColor;
  sign: "+" | "-";
  label: string;
  onClick: () => void;
};

/** 이름표 양옆에서 정원을 줄이고 키우는 동그란 버튼 */
function StepButton({ color, sign, label, onClick }: StepButtonProps) {
  const [soft, strong] = markColors(color);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="relative grid size-6.5 place-items-center rounded-full transition-transform duration-100 before:absolute before:-inset-2 hover:scale-115 active:scale-90 motion-reduce:transition-none"
      style={{ background: soft, color: strong }}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        aria-hidden
      >
        <path d={sign === "+" ? "M12 5v14M5 12h14" : "M5 12h14"} />
      </svg>
    </button>
  );
}
