import { mix, toCss, WHITE, type Rgb } from "./color";
import { createRandom } from "./random";

export type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type Random = () => number;

const CREAM: Rgb = [255, 247, 222];
const BROWN: Rgb = [122, 74, 58];
const LEAF_GREEN: Rgb = [128, 184, 122];
const PINE_GREEN: Rgb = [104, 168, 134];

/** 가장자리가 몽글몽글한 덩어리 하나를 지금 경로에 더합니다. */
export function addPuff(
  path: Path2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  lobes: number,
  random: Random,
) {
  const start = random() * Math.PI;
  const wobble = Array.from({ length: lobes }, () => 0.95 + random() * 0.09);
  const at = (i: number, k: number): [number, number] => {
    const angle = start + (i / lobes) * Math.PI * 2;
    const radius = k * wobble[Math.floor(i) % lobes];
    return [x + Math.cos(angle) * rx * radius, y + Math.sin(angle) * ry * radius];
  };
  path.moveTo(...at(0, 0.94));
  for (let i = 0; i < lobes; i++) {
    const [ax, ay] = at(i + 0.18, 1.1);
    const [bx, by] = at(i + 0.82, 1.1);
    path.bezierCurveTo(ax, ay, bx, by, ...at((i + 1) % lobes, 0.94));
  }
  path.closePath();
}

export type PuffShape = {
  body: Path2D;
  /** 빛을 받는 위쪽 잎 뭉치 */
  lights: Path2D;
  crown: Path2D;
  /** 그늘진 아래쪽 잎 뭉치 */
  shades: Path2D;
  leaves: Path2D;
  pollen: Path2D;
};

/** 반지름 1짜리 덤불 모양. 크기와 색만 바꿔 여러 번 씁니다. */
export function createPuffShape(random: Random): PuffShape {
  const shape: PuffShape = {
    body: new Path2D(),
    lights: new Path2D(),
    crown: new Path2D(),
    shades: new Path2D(),
    leaves: new Path2D(),
    pollen: new Path2D(),
  };
  addPuff(shape.body, 0, 0, 1, 0.84, 17 + Math.floor(random() * 5), random);
  addPuff(shape.crown, -0.12, -0.3, 0.68, 0.42, 13, random);
  for (let i = 0; i < 7; i++) {
    const size = 0.16 + random() * 0.14;
    addPuff(
      shape.lights,
      (random() - 0.55) * 1.15,
      -0.5 + random() * 0.55,
      size,
      size * 0.8,
      8,
      random,
    );
  }
  for (let i = 0; i < 7; i++) {
    const size = 0.15 + random() * 0.15;
    addPuff(
      shape.shades,
      (random() - 0.45) * 1.25,
      0.2 + random() * 0.38,
      size,
      size * 0.75,
      8,
      random,
    );
  }
  for (let i = 0; i < 9; i++) {
    const x = (random() - 0.5) * 0.8;
    const y = (random() - 0.35) * 0.6;
    shape.leaves.moveTo(x + 0.04, y);
    shape.leaves.ellipse(x, y, 0.045, 0.028, random() * 3, 0, Math.PI * 2);
  }
  for (let i = 0; i < 11; i++) {
    const x = (random() - 0.5) * 0.95;
    const y = (random() - 0.5) * 0.7;
    const radius = 0.018 + random() * 0.022;
    shape.pollen.moveTo(x + radius, y);
    shape.pollen.arc(x, y, radius, 0, Math.PI * 2);
  }
  return shape;
}

/** 위는 빛을 받아 옅고 아래는 짙은 덤불을 그립니다. */
export function drawPuff(
  context: Context,
  shape: PuffShape,
  puff: { x: number; y: number; radius: number; color: Rgb; deep: Rgb; flower: Rgb | null },
) {
  const { x, y, radius, color, deep, flower } = puff;
  const light = mix(color, CREAM, 0.6);
  context.save();
  context.translate(x, y);
  context.scale(radius, radius);

  const body = context.createLinearGradient(-0.2, -0.85, 0.15, 0.85);
  body.addColorStop(0, toCss(mix(color, CREAM, 0.5)));
  body.addColorStop(0.45, toCss(color));
  body.addColorStop(1, toCss(mix(color, deep, 0.9)));
  context.fillStyle = body;
  context.fill(shape.body);

  context.globalAlpha = 0.5;
  context.fillStyle = toCss(light);
  context.fill(shape.crown);
  context.globalAlpha = 0.5;
  context.fill(shape.lights);
  context.globalAlpha = 0.42;
  context.fillStyle = toCss(deep);
  context.fill(shape.shades);
  context.globalAlpha = 0.42;
  context.fillStyle = toCss(mix(deep, [108, 130, 92], 0.55));
  context.fill(shape.leaves);
  context.globalAlpha = 0.85;
  context.fillStyle = "#fff0a8";
  context.fill(shape.pollen);

  context.globalAlpha = 0.6;
  context.lineWidth = 1.5 / radius;
  context.strokeStyle = toCss(mix(deep, BROWN, 0.22));
  context.stroke(shape.body);
  context.restore();

  if (flower) drawBlossom(context, x + radius * 0.04, y - radius * 0.02, radius * 0.17, flower);
}

/** 다섯 장짜리 작은 꽃 */
export function drawBlossom(context: Context, x: number, y: number, radius: number, color: Rgb) {
  context.fillStyle = toCss(color);
  context.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = i * 1.2566 - 1.5;
    const px = x + Math.cos(angle) * radius * 0.66;
    const py = y + Math.sin(angle) * radius * 0.6;
    context.moveTo(px + radius * 0.46, py);
    context.arc(px, py, radius * 0.46, 0, Math.PI * 2);
  }
  context.fill();
  context.fillStyle = "#f3b83f";
  context.beginPath();
  context.arc(x, y, radius * 0.34, 0, Math.PI * 2);
  context.fill();
}

function groundShadow(context: Context, x: number, y: number, width: number) {
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, "rgba(126,160,84,.38)");
  gradient.addColorStop(1, "rgba(126,160,84,0)");
  context.save();
  context.translate(x, y);
  context.scale(width, width * 0.26);
  context.fillStyle = gradient;
  context.fillRect(-1, -1, 2, 2);
  context.restore();
}

function drawTree(context: Context, x: number, y: number, size: number, random: Random) {
  const green = mix(LEAF_GREEN, PINE_GREEN, random());
  const deep = mix(green, [58, 126, 104], 0.6);
  groundShadow(context, x + size * 0.12, y, size * 0.85);

  context.beginPath();
  context.moveTo(x - size * 0.13, y - size * 0.5);
  context.quadraticCurveTo(x - size * 0.1, y - size * 0.1, x - size * 0.19, y + size * 0.02);
  context.quadraticCurveTo(x, y + size * 0.07, x + size * 0.19, y + size * 0.02);
  context.quadraticCurveTo(x + size * 0.1, y - size * 0.1, x + size * 0.13, y - size * 0.5);
  context.closePath();
  const bark = context.createLinearGradient(x - size * 0.15, 0, x + size * 0.18, 0);
  bark.addColorStop(0, "#b98a6a");
  bark.addColorStop(1, "#8f6048");
  context.fillStyle = bark;
  context.fill();
  context.strokeStyle = "rgba(112,70,54,.75)";
  context.lineWidth = 1.6;
  context.stroke();

  // 아래 넓은 잎, 위 둥근 잎을 한 윤곽으로 묶습니다.
  const crown = new Path2D();
  addPuff(crown, x - size * 0.3, y - size * 0.72, size * 0.42, size * 0.34, 11, random);
  addPuff(crown, x + size * 0.3, y - size * 0.72, size * 0.42, size * 0.34, 11, random);
  addPuff(crown, x, y - size * 1.05, size * 0.5, size * 0.52, 13, random);
  context.strokeStyle = toCss(mix(deep, [40, 92, 84], 0.35));
  context.lineWidth = 3.6;
  context.lineJoin = "round";
  context.stroke(crown);
  const leaf = context.createLinearGradient(x - size * 0.3, y - size * 1.5, x + size * 0.2, y);
  leaf.addColorStop(0, toCss(mix(green, CREAM, 0.42)));
  leaf.addColorStop(0.5, toCss(green));
  leaf.addColorStop(1, toCss(deep));
  context.fillStyle = leaf;
  context.fill(crown);
  dapple(context, x, y - size * 0.92, size * 0.62, size * 0.5, green, deep, random);
}

function drawShrub(context: Context, x: number, y: number, size: number, random: Random) {
  const green = mix(LEAF_GREEN, [160, 200, 118], random());
  const deep = mix(green, [70, 138, 104], 0.6);
  groundShadow(context, x, y + size * 0.1, size * 1.25);
  const shape = new Path2D();
  addPuff(shape, x - size * 0.42, y - size * 0.22, size * 0.42, size * 0.32, 9, random);
  addPuff(shape, x + size * 0.42, y - size * 0.22, size * 0.42, size * 0.32, 9, random);
  addPuff(shape, x, y - size * 0.42, size * 0.55, size * 0.48, 11, random);
  context.strokeStyle = toCss(mix(deep, [50, 104, 84], 0.4));
  context.lineWidth = 3;
  context.stroke(shape);
  const leaf = context.createLinearGradient(x, y - size, x, y);
  leaf.addColorStop(0, toCss(mix(green, CREAM, 0.42)));
  leaf.addColorStop(1, toCss(mix(green, deep, 0.7)));
  context.fillStyle = leaf;
  context.fill(shape);
  dapple(context, x, y - size * 0.35, size * 0.62, size * 0.32, green, deep, random);
}

// 물감을 톡톡 찍은 듯한 잎 뭉치
function dapple(
  context: Context,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: Rgb,
  deep: Rgb,
  random: Random,
) {
  for (let i = 0; i < 16; i++) {
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random()) * 0.8;
    const dy = Math.sin(angle) * reach;
    const size = rx * (0.14 + random() * 0.16);
    const dab = new Path2D();
    addPuff(dab, x + Math.cos(angle) * reach * rx, y + dy * ry, size, size * 0.8, 7, random);
    context.globalAlpha = 0.3;
    context.fillStyle = toCss(dy < 0.1 ? mix(color, CREAM, 0.6) : deep);
    context.fill(dab);
  }
  context.globalAlpha = 0.8;
  context.fillStyle = "#f8f0a4";
  context.beginPath();
  for (let i = 0; i < 9; i++) {
    const px = x + (random() - 0.5) * rx * 1.3;
    const py = y + (random() - 0.5) * ry * 1.2;
    const radius = Math.max(0.8, rx * 0.028);
    context.moveTo(px + radius, py);
    context.arc(px, py, radius, 0, Math.PI * 2);
  }
  context.fill();
  context.globalAlpha = 1;
}

function drawRock(context: Context, x: number, y: number, size: number) {
  groundShadow(context, x, y, size * 1.2);
  context.beginPath();
  context.moveTo(x - size * 0.8, y);
  context.bezierCurveTo(
    x - size,
    y - size * 0.4,
    x - size * 0.6,
    y - size * 0.55,
    x - size * 0.4,
    y - size * 0.7,
  );
  context.bezierCurveTo(
    x - size * 0.1,
    y - size * 1.05,
    x + size * 0.4,
    y - size * 0.8,
    x + size * 0.45,
    y - size * 0.45,
  );
  context.bezierCurveTo(x + size * 0.9, y - size * 0.5, x + size, y, x + size * 0.75, y);
  context.closePath();
  const stone = context.createLinearGradient(x - size * 0.4, y - size, x + size * 0.4, y);
  stone.addColorStop(0, "#f4f1ea");
  stone.addColorStop(1, "#bdb9bd");
  context.fillStyle = stone;
  context.fill();
  context.strokeStyle = "rgba(140,128,134,.8)";
  context.lineWidth = 2;
  context.stroke();
}

function drawSprout(context: Context, x: number, y: number, size: number, color: Rgb | null) {
  context.fillStyle = "rgba(142,190,98,.85)";
  context.beginPath();
  for (const [dx, tilt] of [
    [-0.45, -0.5],
    [0.45, 0.5],
    [0, 0],
  ]) {
    const px = x + dx * size;
    context.moveTo(px + size * 0.5, y);
    context.ellipse(px, y - size * 0.2, size * 0.24, size * 0.5, tilt, 0, Math.PI * 2);
  }
  context.fill();
  if (color) drawBlossom(context, x, y - size * 0.75, size * 0.72, color);
}

const FLOWERS: Rgb[] = [WHITE, WHITE, WHITE, [255, 226, 128], [246, 160, 140], [168, 180, 226]];

// 나무와 덤불의 자리(0~1). 성이 놓이는 가운데를 비우고 가장자리에 둡니다.
const TREES: [number, number, number][] = [
  [0.06, 0.2, 1.15],
  [0.945, 0.15, 0.9],
  [0.022, 0.52, 0.75],
  [0.975, 0.58, 0.72],
  [0.045, 0.94, 1.05],
  [0.955, 0.93, 1.1],
];
const SHRUBS: [number, number, number][] = [
  [0.17, 0.15, 0.6],
  [0.88, 0.24, 0.62],
  [0.5, 0.53, 1.05],
  [0.02, 0.71, 0.72],
  [0.3, 0.92, 0.66],
  [0.83, 0.97, 0.8],
  [0.56, 0.34, 0.6],
  [0.985, 0.38, 0.6],
];
const ROCKS: [number, number, number][] = [
  [0.035, 0.24, 0.5],
  [0.9, 0.96, 0.55],
  [0.975, 0.45, 0.45],
];

type Size = { width: number; height: number };

function unitOf({ width, height }: Size) {
  return Math.min(76, Math.max(40, Math.sqrt(width * height) / 15));
}

/** 수채화로 칠한 듯한 들판과 작은 들꽃 */
export function drawMeadow(context: Context, size: Size) {
  const { width, height } = size;
  const random = createRandom(21);
  const ground = context.createLinearGradient(0, 0, 0, height);
  ground.addColorStop(0, "#fdf6dc");
  ground.addColorStop(0.16, "#eff3c0");
  ground.addColorStop(0.55, "#e6f0a8");
  ground.addColorStop(0.9, "#eaf2b4");
  ground.addColorStop(1, "#fbf6d6");
  context.fillStyle = ground;
  context.fillRect(0, 0, width, height);

  const washes = ["214,234,140", "250,248,206", "204,230,176", "244,240,160", "255,250,226"];
  for (let i = 0; i < 70; i++) {
    const x = random() * width;
    const y = random() * height;
    const rx = (0.08 + random() * 0.16) * width;
    const wash = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    const color = washes[i % washes.length];
    wash.addColorStop(0, `rgba(${color},.42)`);
    wash.addColorStop(0.7, `rgba(${color},.2)`);
    wash.addColorStop(1, `rgba(${color},0)`);
    context.save();
    context.translate(x, y);
    context.scale(rx, rx * (0.25 + random() * 0.3));
    context.fillStyle = wash;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  }

  // 붓끝으로 찍은 풀
  const count = Math.round((width * height) / 2600);
  for (const color of ["rgba(172,206,104,.3)", "rgba(255,252,214,.5)"]) {
    context.fillStyle = color;
    context.beginPath();
    for (let i = 0; i < count; i++) {
      const x = random() * width;
      const y = random() * height;
      const w = 2 + random() * 7;
      context.moveTo(x + w, y);
      context.ellipse(x, y, w, 1 + random() * 1.8, (random() - 0.5) * 0.5, 0, Math.PI * 2);
    }
    context.fill();
  }

  const unit = unitOf(size);
  const sprouts = Math.round((width * height) / 15000);
  for (let i = 0; i < sprouts; i++) {
    const color = random() < 0.62 ? FLOWERS[Math.floor(random() * FLOWERS.length)] : null;
    drawSprout(context, random() * width, random() * height, unit * (0.12 + random() * 0.1), color);
  }
}

/** 들판 가장자리의 나무, 덤불, 바위. 꽃이 번져도 앞에 남습니다. */
export function drawWoods(context: Context, size: Size, part: "back" | "front") {
  const { width, height } = size;
  const unit = unitOf(size);
  const random = createRandom(part === "back" ? 8 : 9);
  if (part === "back") {
    for (const [x, y, scale] of SHRUBS) {
      drawShrub(context, x * width, y * height, unit * scale * 0.72, random);
    }
    return;
  }
  for (const [x, y, scale] of ROCKS) drawRock(context, x * width, y * height, unit * scale * 0.72);
  for (const [x, y, scale] of TREES) {
    drawTree(context, x * width, y * height, unit * scale * 1.15, random);
  }
}
