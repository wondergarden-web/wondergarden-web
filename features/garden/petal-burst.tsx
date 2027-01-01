import type { CSSProperties } from "react";

const PETALS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2 + (i % 2) * 0.2;
  const distance = 74 + (i % 3) * 26;
  return { dx: Math.cos(angle) * distance, dy: Math.sin(angle) * distance * 0.8 - 26 };
});

type PetalBurstProps = {
  /** 바뀔 때마다 한 번씩 터집니다. 0이면 터지지 않습니다. */
  count: number;
  color: string;
  x: number;
  y: number;
};

/** 문제를 풀었을 때 성에서 사방으로 튀는 꽃잎 */
export function PetalBurst({ count, color, x, y }: PetalBurstProps) {
  if (count === 0) return null;
  return (
    <div key={count} aria-hidden className="absolute" style={{ left: x - 8, top: y }}>
      {PETALS.map(({ dx, dy }, i) => (
        <i
          key={i}
          className="petal-burst"
          style={
            {
              "--dx": `${dx}px`,
              "--dy": `${dy}px`,
              background: i % 3 ? color : "#ffd257",
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
