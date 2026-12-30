import type { Ref } from "react";
import { hexToRgb, mix, toCss, WHITE } from "@/features/garden/color";
import type { FlowerColor } from "@/features/garden/palette";

const SWIRL = "M36 36C47 31 52 17 41 7.4A29 29 0 0 1 64 28.5C58 21 46 26 36 36Z";

/** 위아래로는 막대의 길이만 달라지고 사탕은 모양 그대로 오르내립니다. --pull은 -1(위)~1(아래)입니다. */
const SNAP = {
  transformOrigin: "36px 126px",
  transition: "transform var(--snap, 0ms) cubic-bezier(0.3, 2.2, 0.5, 1)",
};

/**
 * 받기 게임의 조이스틱으로 쓰는 막대사탕. 막대의 아래 끝은 받침 구멍에 꽂혀 움직이지 않습니다.
 * ref는 그 끝을 중심으로 기울어지는 부분(막대와 사탕)입니다.
 */
export function Lollipop({ color, ref }: { color: FlowerColor; ref: Ref<SVGGElement> }) {
  const [bright, deep] = [hexToRgb(color.color), hexToRgb(color.deep)];
  const main = toCss(mix(bright, deep, 0.15));
  const pale = toCss(mix(bright, WHITE, 0.66));
  return (
    <svg
      width="72"
      height="140"
      viewBox="0 0 72 140"
      fill="none"
      aria-hidden
      className="block overflow-visible"
    >
      {/* 받침과 구멍 */}
      <ellipse cx="36" cy="129" rx="21" ry="9" fill="var(--color-wide-line)" />
      <ellipse cx="36" cy="126" rx="21" ry="9" fill="var(--arrow-face)" />
      <ellipse cx="36" cy="126" rx="9" ry="4" fill="var(--button-side)" />
      <g ref={ref} style={SNAP}>
        <g style={{ ...SNAP, transform: "scaleY(calc(1 - var(--pull, 0) * 0.11))" }}>
          <path d="M36 62V125" stroke="var(--ink)" strokeWidth="10" strokeLinecap="round" />
          <path d="M36 62V125" stroke="#fffdf7" strokeWidth="5.5" strokeLinecap="round" />
        </g>
        <g style={{ ...SNAP, transform: "translateY(calc(var(--pull, 0) * 7px))" }}>
          <circle cx="36" cy="36" r="30" fill="#fffdf7" />
          {[0, 60, 120, 180, 240, 300].map((turn, i) => (
            <path
              key={turn}
              d={SWIRL}
              transform={`rotate(${turn} 36 36)`}
              fill={i % 2 ? pale : main}
            />
          ))}
          <circle cx="36" cy="36" r="30" stroke="var(--ink)" strokeWidth="2.5" />
          <path
            d="M19 26C22 19 27 15 33 14"
            stroke="#fff"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      </g>
      {/* 구멍의 앞쪽 테두리. 막대가 꽂혀 보이게 끝을 살짝 덮습니다. */}
      <path d="M27 126A9 4 0 0 0 45 126A9 8 0 0 1 27 126Z" fill="var(--arrow-face)" />
    </svg>
  );
}
