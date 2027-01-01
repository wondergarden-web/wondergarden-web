"use client";

import { useEffect, useRef } from "react";
import { drawFlagCastle, FLAG_CASTLE } from "./flag-castle";
import type { FlowerColor } from "./palette";

const SCALE = 2;

/** 지도 밖에서 쓰는 성 그림 */
export function CastlePicture({ color, width }: { color: FlowerColor; width: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    canvas.width = FLAG_CASTLE.width * SCALE;
    canvas.height = FLAG_CASTLE.height * SCALE;
    context.scale(SCALE, SCALE);
    context.translate(FLAG_CASTLE.originX, FLAG_CASTLE.originY);
    drawFlagCastle(context, color);
  }, [color]);

  return <canvas ref={ref} aria-hidden style={{ width }} className="shrink-0" />;
}
