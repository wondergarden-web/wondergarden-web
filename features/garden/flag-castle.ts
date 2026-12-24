import { hexToRgb, mix, toCss, WHITE, type Rgb } from "./color";
import type { Context } from "./meadow-art";
import type { FlowerColor } from "./palette";

const LINE: Rgb = [112, 52, 44];

/** 그림의 크기. 밑변 가운데가 (52, 106)에 옵니다. */
export const FLAG_CASTLE = { width: 104, height: 110, originX: 52, originY: 106 };

/** 밑변 가운데를 (0, 0)으로 두고 깃발이 꽂힌 성을 그립니다. */
export function drawFlagCastle(context: Context, member: FlowerColor) {
  const paint = member.castle ?? member;
  const wall = hexToRgb(paint.color);
  const gate = hexToRgb(paint.deep);
  const line = toCss(mix(gate, LINE, 0.62));
  context.lineJoin = "round";
  context.lineCap = "round";
  context.lineWidth = 2.2;
  context.strokeStyle = line;

  const shape = (fill: string, points: number[]) => {
    context.beginPath();
    for (let i = 0; i < points.length; i += 2) context.lineTo(points[i], points[i + 1]);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    context.stroke();
  };

  // 깃대와 깃발
  shape(toCss(mix(wall, WHITE, 0.3)), [-5, -50, -5, -100, -1.5, -100, -1.5, -50]);
  context.beginPath();
  context.moveTo(-1.5, -101);
  context.quadraticCurveTo(14, -96, 28, -87);
  context.quadraticCurveTo(12, -83, -1.5, -76);
  context.closePath();
  context.fillStyle = member.blossom ?? toCss(gate);
  context.fill();
  context.stroke();

  shape(toCss(gate), [-22, 0, -22, -50, 22, -50, 22, 0]);
  for (const side of [-1, 1]) {
    const x = side * 34;
    const tower = context.createLinearGradient(x - 13, 0, x + 13, 0);
    tower.addColorStop(0, toCss(mix(wall, WHITE, 0.28)));
    tower.addColorStop(1, toCss(wall));
    context.beginPath();
    context.rect(x - 12, -56, 24, 56);
    context.fillStyle = tower;
    context.fill();
    context.stroke();
    // prettier-ignore
    shape(toCss(mix(wall, gate, 0.35)), [
      x - 14, -56, x - 14, -73, x - 8.5, -73, x - 8.5, -68, x - 3, -68, x - 3, -73,
      x + 3, -73, x + 3, -68, x + 8.5, -68, x + 8.5, -73, x + 14, -73, x + 14, -56,
    ]);
  }

  // 문
  context.beginPath();
  context.moveTo(-10, 0);
  context.lineTo(-10, -17);
  context.arc(0, -17, 10, Math.PI, 0);
  context.lineTo(10, 0);
  context.closePath();
  context.fillStyle = toCss(mix(gate, [52, 28, 44], 0.72));
  context.fill();
  context.stroke();
}
