import { hexToRgb, mix, toCss, WHITE, type Rgb } from "./color";
import type { Context } from "./meadow-art";
import { EMBLEMS } from "./emblem";
import type { FlowerColor } from "./palette";

// 피그마의 성(가로 248, 세로 311)을 이만큼 줄여 그립니다.
const SCALE = 0.62;
const CENTER_X = 124;
const GROUND_Y = 263;

/** 그림의 크기. 밑변 가운데가 (originX, originY)에 옵니다. */
export const FLAG_CASTLE = { width: 128, height: 164, originX: 64, originY: 152 };

const CREAM: Rgb = [255, 246, 226];
const NIGHT: Rgb = [40, 28, 96];

const ROOF =
  "M117 73C121.7 65.7 126.3 65.7 131 73L165 122C167 128 164.7 131.3 158 132C135.3 136 112.7 136 90 132C83.3 131.3 81 128 83 122Z";
const GATE_FRAME =
  "M109.4 263V237.2C109.4 227.5 114.3 222.6 124 222.6C133.7 222.6 138.6 227.5 138.6 237.2V263Z";
const GATE = "M112.8 263V238C112.8 230 116.5 226 124 226C131.5 226 135.2 230 135.2 238V263Z";

/** 밑변 가운데를 (0, 0)으로 두고, 뾰족한 지붕에 깃발이 꽂힌 성을 그립니다. */
export function drawFlagCastle(context: Context, member: FlowerColor) {
  const wall = hexToRgb(member.castle?.color ?? member.color);
  const shade = hexToRgb(member.castle?.deep ?? member.deep);
  const roof = hexToRgb(member.blossom ?? member.deep);
  const light = mix(wall, CREAM, 0.6);
  const dark = toCss(mix(roof, NIGHT, 0.22));

  context.save();
  context.scale(SCALE, SCALE);
  context.translate(-CENTER_X, -GROUND_Y);
  context.lineJoin = "round";
  context.lineCap = "round";

  /** 왼쪽에서 빛을 받는 벽 색 */
  const wallPaint = (left: number, right: number) => {
    const paint = context.createLinearGradient(left, 0, right, 0);
    paint.addColorStop(0, toCss(mix(wall, WHITE, 0.12)));
    paint.addColorStop(0.3, toCss(light));
    paint.addColorStop(0.62, toCss(mix(wall, WHITE, 0.12)));
    paint.addColorStop(1, toCss(mix(wall, shade, 0.72)));
    return paint;
  };
  const block = (x: number, y: number, width: number, height: number, radius: number) => {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fill();
  };
  /** 올록볼록한 성벽 윗부분과 그 아래 그늘 */
  const crown = (left: number, right: number, top: number, teeth: number[], tooth: number) => {
    context.fillStyle = wallPaint(left, right);
    for (const x of teeth) block(x, top, tooth, 20, 4);
    block(left, top + 11, right - left, 20, 9);
    context.globalAlpha = 0.35;
    context.fillStyle = toCss(shade);
    block(left + 9, top + 30, right - left - 18, 5, 2.5);
    context.globalAlpha = 1;
  };
  const emblem = (x: number, y: number, size: number) => {
    context.save();
    context.translate(x, y);
    context.scale(size, size);
    const path = new Path2D(EMBLEMS[member.emblem ?? "diamond"]);
    context.lineWidth = 5;
    context.strokeStyle = toCss(light);
    context.stroke(path);
    context.fillStyle = dark;
    context.fill(path);
    context.restore();
  };

  // 바닥 그림자
  context.fillStyle = "rgba(138,122,74,.22)";
  context.beginPath();
  context.ellipse(CENTER_X, GROUND_Y, 84, 8, 0, 0, Math.PI * 2);
  context.fill();

  // 양옆의 낮은 탑
  for (const x of [64, 184]) {
    context.fillStyle = wallPaint(x - 18, x + 18);
    block(x - 18, 198, 36, 64, 7);
    crown(x - 23, x + 23, 179, [x - 22, x - 5.5, x + 11], 11);
    emblem(x, 229, 0.68);
  }

  // 문이 있는 아래층
  context.fillStyle = wallPaint(82, 166);
  block(82, 200, 84, 63, 8);
  context.fillStyle = toCss(light);
  context.fill(new Path2D(GATE_FRAME));
  context.fillStyle = dark;
  context.fill(new Path2D(GATE));
  context.fillStyle = toCss(light);
  context.beginPath();
  context.arc(131.3, 245, 1.9, 0, Math.PI * 2);
  context.fill();

  // 위층
  context.fillStyle = wallPaint(89, 159);
  block(89, 138, 70, 56, 6);
  crown(74, 174, 176, [76, 95, 139, 158], 14);

  // 깃대와 깃발
  context.fillStyle = toCss(shade);
  block(121.2, 40, 5.6, 34, 2.8);
  context.fillStyle = context.strokeStyle = toCss(roof);
  context.lineWidth = 5;
  const flag = new Path2D("M128 43.5L160 50.5L128 59Z");
  context.fill(flag);
  context.stroke(flag);

  // 지붕
  const tiles = context.createLinearGradient(82, 0, 166, 0);
  tiles.addColorStop(0, toCss(mix(roof, WHITE, 0.24)));
  tiles.addColorStop(0.58, toCss(roof));
  tiles.addColorStop(1, dark);
  context.fillStyle = tiles;
  context.fill(new Path2D(ROOF));
  context.globalAlpha = 0.8;
  context.strokeStyle = toCss(mix(wall, WHITE, 0.3));
  context.lineWidth = 6;
  context.stroke(new Path2D("M115 84C110.3 92.7 104.7 103 98 115"));
  context.globalAlpha = 1;
  crown(80, 168, 120, [82, 100, 118, 136, 154], 12);
  emblem(CENTER_X, 168, 1);
  context.restore();
}
