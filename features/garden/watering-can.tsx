import { useId } from "react";
import { hexToRgb, mix, toCss, WHITE, type Rgb } from "./color";
import { EMBLEMS } from "./emblem";
import { markColors } from "./member-mark";
import type { FlowerColor } from "./palette";

/** 물방울: [물뿌리개 머리에서 옆으로 벗어난 거리, 늦게 떨어지는 시간(ms)] */
const DROPS = [
  [-6, 0],
  [8, 60],
  [-14, 120],
  [2, 170],
  [13, 230],
  [-8, 290],
  [6, 340],
];

type WateringCanProps = {
  /** 바뀔 때마다 한 번씩 물을 주러 옵니다. 0이면 오지 않습니다. */
  count: number;
  color: FlowerColor;
  /** 물뿌리개의 왼쪽 위 자리 */
  x: number;
  y: number;
  scale: number;
};

const NIGHT: Rgb = [40, 28, 96];

/** 문제를 받으면 성으로 날아와 물을 주는 물뿌리개. 시간은 WATER_MS(play-garden.tsx)와 맞춥니다. */
export function WateringCan({ count, color, x, y, scale }: WateringCanProps) {
  const id = useId();
  if (count === 0) return null;
  const [soft, strong] = markColors(color);
  const paint = color.castle ?? color;
  const main = hexToRgb(paint.color);
  const deep = hexToRgb(paint.deep);
  const line = toCss(mix(deep, NIGHT, 0.34));
  const dark = toCss(mix(deep, NIGHT, 0.12));
  const pale = toCss(mix(main, WHITE, 0.62));
  const edge = {
    stroke: line,
    strokeWidth: 2,
    strokeLinejoin: "round",
    strokeLinecap: "round",
  } as const;
  // 손잡이는 굵기를 줄여 가며 겹쳐 그려서 둥근 관처럼 보이게 합니다.
  const tube = (d: string, width: number) => (
    <g strokeLinecap="round">
      <path d={d} stroke={line} strokeWidth={width} />
      <path d={d} stroke={dark} strokeWidth={width - 4} />
      <path d={d} stroke={paint.color} strokeWidth={width - 6.5} />
      <path d={d} stroke="#fff" strokeWidth="1.6" strokeDasharray="14 60" opacity="0.9" />
    </g>
  );

  return (
    <div
      key={count}
      className="absolute origin-top-left"
      style={{ left: x, top: y, transform: `scale(${scale * 0.92})` }}
    >
      <svg
        width="112"
        height="84"
        viewBox="0 0 112 84"
        fill="none"
        className="block watering-can overflow-visible"
      >
        <defs>
          <linearGradient id={`${id}body`} x1="0" x2="1">
            <stop offset="0" stopColor={paint.deep} />
            <stop offset="0.16" stopColor={paint.color} />
            <stop offset="0.36" stopColor={pale} />
            <stop offset="0.62" stopColor={paint.color} />
            <stop offset="1" stopColor={dark} />
          </linearGradient>
          <linearGradient id={`${id}neck`} x1="0" y1="1" x2="0.7" y2="0">
            <stop offset="0" stopColor={dark} />
            <stop offset="0.5" stopColor={paint.color} />
            <stop offset="1" stopColor={pale} />
          </linearGradient>
          <linearGradient id={`${id}rim`} x1="0" x2="1">
            <stop offset="0" stopColor={paint.color} />
            <stop offset="0.32" stopColor="#ffffff" />
            <stop offset="0.6" stopColor={pale} />
            <stop offset="1" stopColor={paint.deep} />
          </linearGradient>
        </defs>

        {/* 뒤 손잡이와 위 손잡이 */}
        {tube("M86 34C112 26 112 66 84 66", 10)}
        {tube("M50 24C50 0 86 0 86 24", 9)}

        {/* 목과 받침대 */}
        <path
          d="M54 60C42 56 34 44 24 30L32 23C40 34 46 40 56 42Z"
          fill={`url(#${id}neck)`}
          {...edge}
        />
        <path
          d="M31 33C38 43 44 48 52 51"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path d="M40 38L52 30" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M40 38L52 30" stroke={pale} strokeWidth="2" strokeLinecap="round" />

        {/* 물이 나오는 머리 */}
        <path d="M22 33L10 34L31 11L33 23Z" fill={`url(#${id}neck)`} {...edge} />
        <ellipse
          cx="19"
          cy="21"
          rx="17"
          ry="6.5"
          transform="rotate(-47 19 21)"
          fill={`url(#${id}rim)`}
          {...edge}
        />
        <ellipse cx="18" cy="20" rx="12.5" ry="3.8" transform="rotate(-47 18 20)" fill={pale} />
        {[-9, -4.5, 0, 4.5, 9].map((along) => (
          <circle key={along} cx={18 + along * 0.68} cy={20 - along * 0.73} r="1.25" fill={line} />
        ))}

        {/* 몸통 */}
        <ellipse cx="69" cy="77" rx="25" ry="4" fill={line} opacity="0.16" />
        <path
          d="M49 25C47 44 45 58 44 70C44 80 94 80 94 70C93 58 91 44 89 25Z"
          fill={`url(#${id}body)`}
          {...edge}
        />
        <path d="M46.6 50C58 55 80 55 91.6 50" stroke={line} strokeWidth="1.4" opacity="0.35" />
        <path
          d="M54.5 35C53 47 52 57 51.5 66"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M61 37C60.3 43 60 47 59.7 51"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* 밝은 테와 못 */}
        <path
          d="M44 66C54 73 84 73 94 66V71C94 80 44 80 44 71Z"
          fill={`url(#${id}rim)`}
          {...edge}
        />
        <ellipse cx="69" cy="25" rx="20.5" ry="5.5" fill={`url(#${id}rim)`} {...edge} />
        <ellipse cx="69" cy="25.5" rx="15.5" ry="3.2" fill={line} />
        <path d="M55 26.5C61 29.5 77 29.5 83 26.5C79 24.8 59 24.8 55 26.5Z" fill="#8fd6f7" />
        {[
          [51.5, 73],
          [60, 75.5],
          [69, 76.2],
          [78, 75.5],
          [86.5, 73],
        ].map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r="1.5" fill="#fff" stroke={line} strokeWidth="0.7" />
        ))}

        {/* 멤버의 문양 */}
        <circle cx="72" cy="50" r="11.5" fill={soft} stroke={`url(#${id}rim)`} strokeWidth="2.6" />
        <path
          d={EMBLEMS[color.emblem ?? "diamond"]}
          transform="translate(72 50) scale(0.53)"
          fill={strong}
        />
        <path
          d="M64.5 45.5C66.5 42.5 69 41.3 72 41.2"
          stroke="#fff"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.9"
        />
      </svg>
      {DROPS.map(([dx, delay]) => (
        <i
          key={delay}
          className="water-drop"
          style={{ left: 8 + dx, animationDelay: `${300 + delay}ms` }}
        />
      ))}
    </div>
  );
}
