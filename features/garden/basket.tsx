import { useId } from "react";
import { hexToRgb, mix, toCss } from "./color";
import type { FlowerColor } from "./palette";

/** rim은 바구니 입구의 높이(위에서부터)입니다. */
export const BASKET = { width: 120, height: 106, rim: 14 };

const WOOD = "#9a6a3f";
const BODY = "M9 16H111C112 52 92 75 60 75C28 75 8 52 9 16Z";

const WEAVE = Array.from({ length: 8 }, (_, row) =>
  Array.from({ length: 10 }, (_, column) => ({
    x: -8 + column * 14 + (row % 2) * 7,
    y: 21 + row * 7,
    isDark: (row + column) % 2 === 0,
  })),
).flat();

type BasketProps = { color: FlowerColor; label: string; scale: number };

/** 받기 게임에서 문제를 받는 둥근 바구니. 입구의 색으로 누구의 바구니인지 구분하고, 내 바구니에만 이름과 넓이를 적습니다. */
export function Basket({ color, label, scale }: BasketProps) {
  const id = useId();
  return (
    <span className="block" style={{ width: BASKET.width, height: BASKET.height, zoom: scale }}>
      <svg width="120" height="78" viewBox="0 0 120 78" fill="none" className="block">
        <defs>
          <linearGradient id={`${id}shade`} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0.1" stopColor="#fff3d9" stopOpacity="0.35" />
            <stop offset="0.45" stopColor="#8a5528" stopOpacity="0" />
            <stop offset="1" stopColor="#6e3f1a" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id={`${id}rim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color.color} />
            <stop
              offset="1"
              stopColor={toCss(mix(hexToRgb(color.color), hexToRgb(color.deep), 0.65))}
            />
          </linearGradient>
          <clipPath id={`${id}clip`}>
            <path d={BODY} />
          </clipPath>
        </defs>
        <path d={BODY} fill="#a9713a" />
        <g clipPath={`url(#${id}clip)`}>
          {/* 벽돌처럼 어긋나게 엮은 줄. 칸마다 가는 결을 두 줄씩 넣습니다. */}
          {WEAVE.map(({ x, y, isDark }) => (
            <g key={`${x}-${y}`}>
              <rect
                x={x}
                y={y}
                width="13.5"
                height="6.6"
                rx="3"
                fill={isDark ? "#dca567" : "#edc48c"}
                stroke="#a9713a"
                strokeWidth="1"
              />
              <path
                d={`M${x + 2.5} ${y + 2.4}h8.5M${x + 2.5} ${y + 4.4}h8.5`}
                stroke="#b98048"
                strokeWidth="0.7"
                strokeLinecap="round"
              />
            </g>
          ))}
          <path d={BODY} fill={`url(#${id}shade)`} />
          {/* 테두리 아래의 그늘 */}
          <path d="M0 14H120V29Q60 37 0 29Z" fill="#6e3f1a" opacity="0.32" />
        </g>
        <path d={BODY} stroke={WOOD} strokeWidth="3" />
        <rect
          x="3"
          y="5"
          width="114"
          height="19"
          rx="9.5"
          fill={`url(#${id}rim)`}
          stroke={color.deep}
          strokeWidth="3"
        />
        {/* 테두리를 감은 끈 */}
        <path
          d={Array.from({ length: 11 }, (_, i) => `M${13 + i * 9} 20l5-12`).join("")}
          stroke={color.deep}
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>
      <span className="block text-center text-[1.125rem] leading-7 font-bold whitespace-nowrap halo-text">
        {/* 넓이가 바뀔 때마다 통통 튑니다. */}
        <span key={label} className="inline-block boing tabular-nums">
          {label}
        </span>
      </span>
    </span>
  );
}
