import { EMBLEMS } from "./emblem";
import type { FlowerColor } from "./palette";

type MemberMarkProps = { color: FlowerColor; size?: number; className?: string };

/** 멤버 표시에 쓰는 [바탕색, 문양색] */
export function markColors(color: FlowerColor): [string, string] {
  return color.mark ?? [color.deep, "#ffffff"];
}

/** 멤버 색 동그라미에 문양을 넣은 표시. 이름은 옆이나 title에 따로 적습니다. */
export function MemberMark({ color, size = 26, className = "" }: MemberMarkProps) {
  const [background, emblem] = markColors(color);
  return (
    <svg
      width={size}
      height={size}
      viewBox="-24 -24 48 48"
      aria-hidden
      className={`inline-block shrink-0 ${className}`}
    >
      <circle r="24" fill={background} />
      <path d={EMBLEMS[color.emblem ?? "diamond"]} fill={emblem} />
    </svg>
  );
}
