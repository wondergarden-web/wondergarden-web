"use client";

import { useEffect, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { CastlePicture } from "@/features/garden/castle-picture";
import type { FlowerColor } from "@/features/garden/palette";
import { createRandom } from "@/features/garden/random";

const SHOW_MS = 3600;
const random = createRandom(8);

/** 양쪽 아래 구석에서 번갈아 터지는 색종이. dx와 dy는 가장 높이 솟았을 때의 자리(vw, vh)입니다. */
const PAPERS = Array.from({ length: 110 }, (_, i) => ({
  isLeft: i % 2 === 0,
  dx: 4 + random() * 62,
  dy: 18 + random() * 70,
  delay: Math.floor(i / 37) * 420 + random() * 220,
  width: 7 + random() * 8,
  height: 10 + random() * 14,
  isRound: random() < 0.25,
  tone: Math.floor(random() * 6),
}));

type FanfareProps = {
  /** 1등 한 정원의 색 */
  color: FlowerColor;
  title: string;
  text: string;
  onEnd: () => void;
};

/** 게임이 끝나면 1등 한 정원을 축하하며 화면 전체에 터지는 빵빠레. 화면을 가리지만 눌리는 것을 막지는 않습니다. */
export function Fanfare({ color, title, text, onEnd }: FanfareProps) {
  useEffect(() => {
    const timer = window.setTimeout(onEnd, SHOW_MS);
    return () => window.clearTimeout(timer);
    // 한 번만 재고, 그사이 화면이 새로 그려져도 처음부터 다시 재지 않습니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tones = [color.color, color.deep, "#ffd257", "#ff8fb8", "#7fdcc4", "#fffdf7"];
  return createPortal(
    <div className="all-done" aria-hidden>
      <div className="fanfare-rays" />
      {PAPERS.map(({ isLeft, dx, dy, delay, width, height, isRound, tone }, i) => (
        <i
          key={i}
          className="fanfare-paper"
          style={
            {
              [isLeft ? "left" : "right"]: "-1rem",
              width,
              height: isRound ? width : height,
              borderRadius: isRound ? "50%" : 2,
              background: tones[tone],
              animationDelay: `${delay}ms`,
              "--dx": `${isLeft ? dx : -dx}vw`,
              "--dy": `-${dy}vh`,
            } as CSSProperties
          }
        />
      ))}
      <div className="flex all-done-sign flex-col items-center rounded-card border-(length:--outline-width) border-button-line surface px-12 pt-6 pb-7 text-center shadow-float">
        <span className="all-done-castle">
          <CastlePicture color={color} width={128} />
        </span>
        <strong className="mt-2 text-title leading-tight whitespace-nowrap">{title}</strong>
        <span className="mt-3 font-bold">{text}</span>
      </div>
    </div>,
    document.body,
  );
}
