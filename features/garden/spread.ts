import { createRandom } from "./random";

/** 화면 넓이의 제곱근을 1로 본 좌표에서, 미리 계산해 두는 네모의 반쪽 크기와 칸 수 */
const HALF = 1.3;
const CELLS = 130;
const CELL = (HALF * 2) / CELLS;
/** 성에서 바깥으로 놓이는 덩어리들: [성까지의 거리, 반지름, 한 바퀴의 개수] */
const RINGS: [distance: number, radius: number, count: number][] = [
  [0.125, 0.085, 5],
  [0.25, 0.1, 8],
  [0.39, 0.115, 10],
  [0.55, 0.14, 12],
  [0.74, 0.17, 13],
  [0.98, 0.21, 14],
];
const CORE_RADIUS = 0.085;
/** 앞 덩어리가 이만큼 차면 다음 덩어리가 자라기 시작합니다. */
const NEXT_AT = 0.62;
/** 덩어리가 제 크기를 넘으면 이만큼 더디게 번집니다. */
const SLOW = 5;

type Lobe = { x: number; y: number; radius: number; angle: number; ring: number; parent: number };
type StartedLobe = Lobe & {
  start: number;
  /** 뻗어 나오기 시작하는, 안쪽 덩어리 위의 자리 */
  from: { x: number; y: number };
  /** 시작한 자리에서 덩어리의 가장 먼 곳까지 */
  span: number;
};

function turnBetween(a: number, b: number) {
  const gap = Math.abs(a - b) % (Math.PI * 2);
  return Math.min(gap, Math.PI * 2 - gap);
}

/** 성에서 뻗어 나갈 덩어리의 자리를 정합니다. */
function placeLobes(random: () => number): Lobe[] {
  const lobes: Lobe[] = [{ x: 0, y: 0, radius: CORE_RADIUS, angle: 0, ring: 0, parent: -1 }];
  RINGS.forEach(([distance, radius, count], index) => {
    const inner = lobes.map((lobe, i) => ({ lobe, i })).filter(({ lobe }) => lobe.ring === index);
    const turn = random() * Math.PI * 2;
    for (let k = 0; k < count; k++) {
      const angle = turn + ((k + (random() - 0.5) * 0.5) / count) * Math.PI * 2;
      const reach = distance * (0.9 + random() * 0.24);
      const x = Math.cos(angle) * reach;
      const y = Math.sin(angle) * reach;
      // 가장 가까운 안쪽 덩어리에서 뻗어 나옵니다.
      const near = inner.reduce((a, b) =>
        Math.hypot(a.lobe.x - x, a.lobe.y - y) <= Math.hypot(b.lobe.x - x, b.lobe.y - y) ? a : b,
      );
      const size = radius * (0.85 + random() * 0.35);
      lobes.push({ x, y, radius: size, angle, ring: index + 1, parent: near.i });
    }
  });
  return lobes;
}

/** 한쪽이 차면 다른 방향으로 넘어가도록 자라는 순서를 정합니다. */
function orderLobes(lobes: Lobe[], random: () => number): StartedLobe[] {
  const started: StartedLobe[] = [
    { ...lobes[0], start: 0, from: { x: 0, y: 0 }, span: CORE_RADIUS },
  ];
  const done = new Set([0]);
  let last = random() * Math.PI * 2;
  while (done.size < lobes.length) {
    let next = -1;
    let best = Infinity;
    lobes.forEach((lobe, i) => {
      if (done.has(i) || !done.has(lobe.parent)) return;
      const turned = turnBetween(lobe.angle, last) / Math.PI;
      const cost = lobe.ring * 1.5 + random() * 1.3 - turned * 1.2;
      if (cost < best) [best, next] = [cost, i];
    });
    const lobe = lobes[next];
    const parent = lobes[lobe.parent];
    const gap = Math.hypot(lobe.x - parent.x, lobe.y - parent.y);
    const step = Math.min(gap, parent.radius * 0.7) / gap;
    const from = {
      x: parent.x + (lobe.x - parent.x) * step,
      y: parent.y + (lobe.y - parent.y) * step,
    };
    // 시작할 자리가 이미 숲으로 덮인 뒤에 뻗어 나와서, 떨어진 섬이 생기지 않습니다.
    const start = Math.max(done.size * NEXT_AT, timeAt(started, from.x, from.y));
    started.push({ ...lobe, start, from, span: gap * (1 - step) + lobe.radius });
    done.add(next);
    last = lobe.angle;
  }
  return started;
}

/** 이 자리가 몇 번째쯤에 덮이는지 */
function timeAt(lobes: StartedLobe[], x: number, y: number) {
  let time = Infinity;
  // 시작하는 순서대로 들어 있어서, 이미 덮인 뒤에 시작하는 덩어리부터는 보지 않습니다.
  for (const lobe of lobes) {
    if (lobe.start >= time) break;
    const gap = Math.sqrt((x - lobe.x) ** 2 + (y - lobe.y) ** 2);
    const way = Math.sqrt((x - lobe.from.x) ** 2 + (y - lobe.from.y) ** 2);
    const over = Math.max(0, gap / lobe.radius - 1);
    time = Math.min(time, lobe.start + way / lobe.span + over * SLOW);
  }
  return time;
}

type Spread = {
  /** 칸마다 "넓이가 몇일 때 덮이는지"를, 같은 넓이인 원의 반지름으로 적어 둔 표 */
  reach: Float32Array;
  lobes: StartedLobe[];
};

/** 칸마다 "넓이가 몇일 때 덮이는지"를 계산합니다. */
function createSpread(seed: number): Spread {
  const random = createRandom(seed);
  const lobes = orderLobes(placeLobes(random), random);
  const side = CELLS + 1;
  const times = new Float32Array(side * side);
  for (let row = 0; row < side; row++) {
    for (let column = 0; column < side; column++) {
      const x = column * CELL - HALF;
      const y = row * CELL - HALF;
      times[row * side + column] = timeAt(lobes, x, y);
    }
  }
  // 덮이는 순서대로 넓이를 매겨서, 모양이 달라도 같은 점유율이면 원과 넓이가 같게 합니다.
  const order = Array.from(times.keys()).sort((a, b) => times[a] - times[b]);
  const reach = new Float32Array(times.length);
  order.forEach((cell, rank) => {
    reach[cell] = Math.sqrt(((rank + 0.5) * CELL * CELL) / Math.PI);
  });
  return { reach, lobes };
}

const spreads = new Map<number, Spread>();

function spreadOf(index: number): Spread {
  let spread = spreads.get(index);
  if (!spread) {
    spread = createSpread(index * 17 + 7);
    spreads.set(index, spread);
  }
  return spread;
}

/** 표에서 성으로부터 (dx, dy)만큼 떨어진 곳의 값을 읽습니다. 표 바깥이면 null입니다. */
function read(table: Float32Array, dx: number, dy: number): number | null {
  const x = (dx + HALF) / CELL;
  const y = (dy + HALF) / CELL;
  if (x < 0 || y < 0 || x > CELLS || y > CELLS) return null;
  const column = Math.min(CELLS - 1, Math.floor(x));
  const row = Math.min(CELLS - 1, Math.floor(y));
  const u = x - column;
  const v = y - row;
  const at = row * (CELLS + 1) + column;
  const top = table[at] * (1 - u) + table[at + 1] * u;
  const below = table[at + CELLS + 1] * (1 - u) + table[at + CELLS + 2] * u;
  return top * (1 - v) + below * v;
}

/**
 * 성에서 (dx, dy)만큼 떨어진 곳이 덮이려면 숲의 반지름이 얼마여야 하는지 돌려줍니다.
 * 숲은 동그랗게 커지지 않고, 한쪽 덩어리가 차면 다른 방향의 덩어리로 뻗어 나갑니다.
 * index가 같은 멤버는 늘 같은 모양으로 자랍니다.
 */
export function reachOf(index: number, dx: number, dy: number, unit: number): number {
  const reach = read(spreadOf(index).reach, dx / unit, dy / unit);
  return reach === null ? Math.hypot(dx, dy) + unit : reach * unit;
}

/** 큰 정원 안에 남는 작은 땅의 윤곽. 동그랗지 않도록 방향마다 반지름에 곱하는 값입니다. */
export function coreEdge(angle: number, index: number): number {
  return (
    1 +
    Math.sin(angle * 2 + index * 2.4 + 0.6) * 0.24 +
    Math.sin(angle * 3 - index * 1.7) * 0.14 +
    Math.sin(angle * 5 + index) * 0.08
  );
}
