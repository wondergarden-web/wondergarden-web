import { mix, toCss, WHITE, type Rgb } from "./color";
import { createRandom } from "./random";

export type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type Random = () => number;

const CREAM: Rgb = [255, 251, 236];
const MILK: Rgb = [255, 254, 251];
const LEAF_GREEN: Rgb = [194, 211, 124];
const PINE_GREEN: Rgb = [164, 197, 124];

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
  for (let i = 0; i < 15; i++) {
    const size = 0.09 + random() * 0.12;
    addPuff(
      shape.lights,
      (random() - 0.53) * 1.4,
      -0.55 + random() * 0.85,
      size,
      size * 0.8,
      8,
      random,
    );
  }
  for (let i = 0; i < 12; i++) {
    const size = 0.08 + random() * 0.12;
    addPuff(
      shape.shades,
      (random() - 0.47) * 1.45,
      0.05 + random() * 0.55,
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
  const light = mix(color, MILK, 0.72);
  context.save();
  context.translate(x, y);
  context.scale(radius, radius);

  const body = context.createLinearGradient(-0.2, -0.85, 0.15, 0.85);
  body.addColorStop(0, toCss(mix(color, MILK, 0.5)));
  body.addColorStop(0.5, toCss(color));
  body.addColorStop(1, toCss(mix(color, deep, 0.8)));
  context.fillStyle = body;
  context.fill(shape.body);

  context.globalAlpha = 0.4;
  context.fillStyle = toCss(light);
  context.fill(shape.crown);
  context.globalAlpha = 0.3;
  context.fillStyle = toCss(deep);
  context.fill(shape.shades);
  context.fill(shape.leaves);
  context.globalAlpha = 0.55;
  context.fillStyle = toCss(light);
  context.fill(shape.lights);
  context.globalAlpha = 0.9;
  context.fillStyle = "#fffbe6";
  context.fill(shape.pollen);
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
  gradient.addColorStop(0, "rgba(166,172,92,.3)");
  gradient.addColorStop(1, "rgba(166,172,92,0)");
  context.save();
  context.translate(x, y);
  context.scale(width, width * 0.26);
  context.fillStyle = gradient;
  context.fillRect(-1, -1, 2, 2);
  context.restore();
}

function drawTree(context: Context, x: number, y: number, size: number, random: Random) {
  const green = mix(LEAF_GREEN, PINE_GREEN, random());
  const deep = mix(green, [122, 162, 88], 0.6);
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

  // 아래 넓은 잎 둘과 위 둥근 잎. 나무마다 한쪽으로 조금씩 기울고 키가 다릅니다.
  const lean = (random() - 0.5) * 0.24;
  const tall = 0.94 + random() * 0.2;
  const [left, right] = [0.38 + random() * 0.09, 0.38 + random() * 0.09];
  const crown = new Path2D();
  addPuff(crown, x - size * 0.3, y - size * 0.7, size * left, size * 0.34, 11, random);
  addPuff(crown, x + size * 0.3, y - size * 0.76, size * right, size * 0.34, 11, random);
  addPuff(
    crown,
    x + size * lean,
    y - size * 1.05 * tall,
    size * 0.5,
    size * 0.5 * tall,
    13,
    random,
  );
  const leaf = context.createLinearGradient(x - size * 0.3, y - size * 1.5, x + size * 0.2, y);
  leaf.addColorStop(0, toCss(mix(green, CREAM, 0.42)));
  leaf.addColorStop(0.5, toCss(green));
  leaf.addColorStop(1, toCss(deep));
  context.fillStyle = leaf;
  context.fill(crown);
  dapple(context, x, y - size * 0.92, size * 0.62, size * 0.5, green, deep, random);
}

function drawShrub(context: Context, x: number, y: number, size: number, random: Random) {
  const green = mix(LEAF_GREEN, [220, 224, 146], random());
  const deep = mix(green, [140, 176, 96], 0.6);
  groundShadow(context, x, y + size * 0.1, size * 1.25);
  const shape = new Path2D();
  addPuff(shape, x - size * 0.42, y - size * 0.22, size * 0.42, size * 0.32, 9, random);
  addPuff(shape, x + size * 0.42, y - size * 0.22, size * 0.42, size * 0.32, 9, random);
  addPuff(shape, x, y - size * 0.42, size * 0.55, size * 0.48, 11, random);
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
}

function drawSprout(context: Context, x: number, y: number, size: number, color: Rgb | null) {
  context.fillStyle = "rgba(184,206,112,.9)";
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

type Wood = [kind: "tree" | "shrub" | "rock", dx: number, dy: number, scale: number];

/**
 * 들판에 무리 지어 자라는 나무, 덤불, 바위. x와 y는 무리의 자리(0~1)이고,
 * dx와 dy는 무리 안에서 나무 크기로 잰 거리라서 화면 비율이 바뀌어도 무리가 흩어지지 않습니다.
 */
const THICKETS: { x: number; y: number; woods: Wood[] }[] = [
  {
    x: 0.075,
    y: 0.21,
    woods: [
      ["tree", 0.95, -0.42, 0.72],
      ["tree", 0, 0, 1.2],
      ["tree", -0.95, 0.22, 0.62],
      ["shrub", 0.82, 0.16, 0.6],
      ["rock", 1.5, 0.2, 0.34],
    ],
  },
  {
    x: 0.335,
    y: 0.115,
    woods: [
      ["tree", 0, 0, 0.56],
      ["shrub", 0.62, 0.1, 0.42],
    ],
  },
  {
    x: 0.925,
    y: 0.2,
    woods: [
      ["tree", 0.72, -0.3, 0.98],
      ["tree", -0.28, 0.12, 0.6],
      ["shrub", 0.4, 0.3, 0.52],
    ],
  },
  {
    x: 0.012,
    y: 0.6,
    woods: [
      ["tree", 0, 0, 0.86],
      ["shrub", 0.7, 0.24, 0.5],
    ],
  },
  {
    x: 0.985,
    y: 0.57,
    woods: [
      ["shrub", 0, 0, 0.72],
      ["rock", -0.72, 0.14, 0.4],
    ],
  },
  {
    x: 0.13,
    y: 0.95,
    woods: [
      ["shrub", -1.25, -0.1, 0.8],
      ["tree", 0, 0, 0.78],
      ["rock", 0.62, 0.1, 0.42],
    ],
  },
  {
    x: 0.43,
    y: 0.93,
    woods: [
      ["tree", -0.85, -0.2, 0.66],
      ["tree", 0, 0, 1.05],
      ["shrub", 0.86, 0.14, 0.56],
    ],
  },
  {
    x: 0.935,
    y: 0.93,
    woods: [
      ["tree", 0.95, -0.36, 0.76],
      ["tree", 0, 0, 1.16],
      ["shrub", -0.95, 0.14, 0.64],
    ],
  },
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
  ground.addColorStop(0, "#fffcea");
  ground.addColorStop(0.16, "#fcf9d9");
  ground.addColorStop(0.55, "#f7f5c6");
  ground.addColorStop(0.9, "#f9f6ce");
  ground.addColorStop(1, "#fffbe4");
  context.fillStyle = ground;
  context.fillRect(0, 0, width, height);

  const washes = ["232,236,164", "255,252,230", "230,238,188", "253,240,184", "255,254,242"];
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
  for (const color of ["rgba(204,212,122,.34)", "rgba(255,254,236,.7)"]) {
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

/** 들판의 나무, 덤불, 바위. 정원의 덤불이 번지면 그 아래로 덮입니다. */
export function drawWoods(context: Context, size: Size) {
  const { width, height } = size;
  const unit = unitOf(size);
  const random = createRandom(8);
  const spots = THICKETS.flatMap(({ x, y, woods }) =>
    woods.map(([kind, dx, dy, scale]) => ({
      kind,
      x: x * width + dx * unit,
      y: y * height + dy * unit,
      scale: unit * scale,
    })),
  ).sort((a, b) => a.y - b.y);
  for (const { kind, x, y, scale } of spots) {
    if (kind === "tree") drawTree(context, x, y, scale * 1.15, random);
    else if (kind === "shrub") drawShrub(context, x, y, scale * 0.72, random);
    else drawRock(context, x, y, scale * 0.72);
  }
}
