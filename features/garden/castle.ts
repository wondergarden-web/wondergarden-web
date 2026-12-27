import { hexToRgb, mix, toCss, WHITE, type Rgb } from "./color";
import type { FlowerColor } from "./palette";

const LAMP = "#ffe09a";
const SNOW = "#ffffff";

/** 성 그림의 크기. 밑변 가운데가 (66, 162)에 옵니다. */
export const CASTLE = { width: 132, height: 166, originX: 66, originY: 162 };

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** 밑변 가운데를 (0, 0)으로 두고 성을 그립니다. 벽은 흰빛, 지붕은 멤버 색입니다. night는 지붕과 창문에 섞는 어두운 색입니다. */
export function drawCastle(context: Context, member: FlowerColor, night: Rgb) {
  const paint = member.castle ?? member;
  const color = hexToRgb(paint.color);
  const deep = hexToRgb(paint.deep);
  const wall = toCss(mix(color, WHITE, 0.86));
  const wallShade = toCss(mix(color, WHITE, 0.6));
  const wallDark = toCss(mix(mix(color, deep, 0.4), WHITE, 0.28));
  const roof = toCss(mix(deep, night, 0.42));
  const roofLight = toCss(mix(deep, night, 0.12));
  const glass = toCss(mix(deep, night, 0.62));

  const box = (fill: string, x: number, y: number, width: number, height: number) => {
    context.fillStyle = fill;
    context.fillRect(x, y, width, height);
  };
  const shape = (fill: string, ...points: number[]) => {
    context.fillStyle = fill;
    context.beginPath();
    for (let i = 0; i < points.length; i += 2) context.lineTo(points[i], points[i + 1]);
    context.closePath();
    context.fill();
  };
  const arch = (fill: string, x: number, bottom: number, top: number, radius: number) => {
    context.fillStyle = fill;
    context.beginPath();
    context.moveTo(x - radius, bottom);
    context.lineTo(x - radius, top);
    context.arc(x, top, radius, Math.PI, 0);
    context.lineTo(x + radius, bottom);
    context.fill();
  };
  const windows = (x: number, y: number, count: number, gap: number, lit: number[] = []) => {
    for (let i = 0; i < count; i++) {
      arch(lit.includes(i) ? LAMP : glass, x + i * gap, y + 5, y + 1.3, 1.3);
    }
  };
  // 둥근 탑: 왼쪽은 빛, 오른쪽은 그늘
  const tower = (x: number, width: number, top: number, bottom = 0) => {
    box(wall, x - width / 2, top, width, bottom - top);
    box(wallShade, x + width * 0.08, top, width * 0.42, bottom - top);
    box(wallDark, x + width * 0.32, top, width * 0.18, bottom - top);
  };
  const ring = (x: number, width: number, y: number, height: number) => {
    box(wall, x - width / 2, y, width, height);
    box(wallShade, x + width * 0.08, y, width * 0.42, height);
    for (let i = 0; i < 4; i++) {
      box(wallDark, x - width / 2 + 1 + i * (width / 4), y + height, width / 8, 2);
    }
  };
  const spire = (x: number, w: number, y: number, h: number) => {
    shape(roof, x - w / 2, y, x, y - h, x + w / 2, y);
    shape(roofLight, x - w / 2, y, x, y - h, x - w * 0.04, y);
    // prettier-ignore
    shape(SNOW, x - w / 2, y, x - w * 0.2, y - h * 0.6, x - w * 0.16, y - h * 0.22, x - w * 0.02, y - h * 0.12, x - w * 0.08, y);
    box(roof, x - 0.5, y - h - 6, 1, 7);
  };

  // 가장 높은 뒤쪽 탑
  tower(-13, 15, -112, -50);
  ring(-13, 21, -108, 6);
  tower(-13, 13, -122, -108);
  spire(-13, 17, -122, 30);
  windows(-15, -119, 2, 5);
  windows(-13, -96, 1, 1);

  // 오른쪽 탑과 문이 있는 별채
  tower(52, 14, -68);
  ring(52, 20, -76, 9);
  spire(52, 19, -76, 15);
  windows(50, -60, 1, 1);
  windows(50, -44, 1, 1, [0]);
  box(wall, 26, -34, 22, 34);
  box(wallShade, 38, -34, 10, 34);
  shape(SNOW, 24, -34, 29, -41, 46, -41, 50, -34);
  windows(31, -27, 3, 6, [1]);
  arch(glass, 37, 0, -9, 4);

  // 눈 쌓인 지붕의 본채
  box(wallShade, -24, -58, 52, 58);
  box(wallDark, 20, -58, 8, 58);
  shape(roof, -36, -84, 21, -84, 29, -57, -24, -57);
  shape(SNOW, -36, -84, -12, -84, -16, -77, -23, -79, -27, -70);
  shape(SNOW, 10, -84, 21, -84, 24, -74, 17, -77, 14, -80);
  for (const x of [-12, 16]) shape(roofLight, x - 3, -64, x, -71, x + 3, -64);
  shape(wall, -47, 0, -47, -58, -35.5, -84, -24, -58, -24, 0);
  shape(SNOW, -49, -56, -35.5, -87, -22, -56, -25, -56, -35.5, -80, -46, -56);
  for (const y of [-50, -37, -24]) {
    windows(-18, y, 2, 6, y === -24 ? [1] : []);
    windows(14, y, 3, 5, y === -37 ? [0] : []);
    windows(-41, y, 3, 5.5, y === -24 ? [0, 1] : []);
  }
  windows(-35.5, -66, 1, 1);

  // 앞쪽 둥근 탑과 모서리 첨탑
  tower(1, 12, -72);
  ring(1, 16, -74, 5);
  spire(1, 16, -74, 27);
  windows(-1, -62, 1, 1);
  windows(-1, -42, 1, 1);
  windows(-1, -26, 1, 1, [0]);
  tower(-47, 5, -64, -40);
  spire(-47, 8, -64, 14);
  tower(28, 5, -62, -36);
  spire(28, 8, -62, 15);
}
