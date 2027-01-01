"use client";

import { useEffect, type CSSProperties } from "react";
import { CastlePicture } from "@/features/garden/castle-picture";
import type { FlowerColor } from "@/features/garden/palette";
import { createRandom } from "@/features/garden/random";

const SHOW_MS = 3000;

const random = createRandom(21);
/** 아래에서 솟았다가 흩날리며 떨어지는 꽃잎 */
const PETALS = Array.from({ length: 44 }, () => ({
  left: 8 + random() * 84,
  drift: (random() - 0.5) * 260,
  rise: 45 + random() * 45,
  delay: random() * 450,
  size: 14 + random() * 14,
  tone: Math.floor(random() * 3),
}));

type AllDoneProps = {
  /** 내 정원의 색 */
  color: FlowerColor;
  onEnd: () => void;
};

/** 오늘 문제를 모두 풀었을 때 잠깐 나오는 축하. 화면을 가리지만 눌리는 것을 막지는 않습니다. */
export function AllDone({ color, onEnd }: AllDoneProps) {
  useEffect(() => {
    const timer = window.setTimeout(onEnd, SHOW_MS);
    return () => window.clearTimeout(timer);
    // 한 번만 재고, 그사이 화면이 새로 그려져도 처음부터 다시 재지 않습니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tones = [color.color, color.deep, "#ffd257"];
  return (
    <div className="all-done" role="status">
      <div aria-hidden className="absolute inset-0">
        {PETALS.map(({ left, drift, rise, delay, size, tone }, i) => (
          <i
            key={i}
            className="all-done-petal"
            style={
              {
                left: `${left}%`,
                width: size,
                height: size,
                background: tones[tone],
                animationDelay: `${delay}ms`,
                "--drift": `${drift}px`,
                "--rise": `-${rise}vh`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="card flex all-done-sign flex-col items-center rounded-card surface px-10 pt-6 pb-7 text-center shadow-float">
        <span className="all-done-castle">
          <CastlePicture color={color} width={128} />
        </span>
        <strong className="mt-2 text-title">오늘 문제 완료!</strong>
        <span className="mt-1 text-muted">내 정원이 활짝 피었어요</span>
      </div>
    </div>
  );
}
