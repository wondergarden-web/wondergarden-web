import { clamp, hexToRgb, mix, mixHue, smoothstep, type Rgb } from "./color";
import type { GardenMember } from "./flower-field";
import type { Point } from "./layout";
import { createRandom } from "./random";
import { coreEdge, reachOf } from "./spread";

const MILK: Rgb = [255, 253, 249];
const FLOWER: Rgb = [255, 255, 252];
/** 숲을 가로로 조금 납작하게 만드는 비율 */
const FLAT = 1.22;
/** 색이 이어지는 폭. 클수록 숲 안쪽까지 천천히 섞입니다. */
const BLEND_WIDTH = 0.8;

type Seed = {
  x: number;
  y: number;
  size: number;
  shape: number;
  /** 덤불마다 조금씩 다른 색: 옅음 / 제 색 / 짙음 / 이웃 색 */
  tint: number;
  order: number;
  hasFlower: boolean;
  /** 멤버마다, 숲의 반지름이 얼마일 때 이 자리가 덮이는지 */
  reaches: number[];
};

export type Puff = {
  /** 자리마다 다른 번호. 그려 둔 그림을 다시 쓸 때 씁니다. */
  id: number;
  /** 다 자랐을 때의 반지름 */
  fullRadius: number;
  x: number;
  y: number;
  radius: number;
  color: Rgb;
  deep: Rgb;
  flower: Rgb | null;
  shape: number;
  /** 이 덤불이 속한 숲과, 그 성까지의 거리 */
  owner: number;
  distance: number;
};

/** 둥근 숲. 들쭉날쭉해 보이도록 방향마다 반지름을 조금 바꿉니다. */
function roundReach(index: number, dx: number, dy: number) {
  const angle = Math.atan2(dy, dx);
  const ragged = 1 + Math.sin(angle * 3 + index * 2.1) * 0.08 + Math.sin(angle * 5 - index) * 0.05;
  return Math.hypot(dx, dy * FLAT) / ragged;
}

/**
 * 덤불의 자리를 한 번만 정해 두고, 멤버별 반지름을 주면 지금 자라 있는 덤불을 돌려줍니다.
 * 위쪽(뒤)부터 그리는 순서라서 자라는 동안 앞뒤가 바뀌지 않습니다.
 */
export class PuffField {
  private readonly seeds: Seed[] = [];
  private readonly diagonal: number;
  private readonly colors: { color: Rgb; deep: Rgb; mate: Rgb }[];

  constructor(
    width: number,
    height: number,
    private members: GardenMember[],
    private readonly unit: number,
    shapeCount: number,
    private readonly isRound = false,
  ) {
    this.colors = members.map(({ color, deep, mate }) => ({
      color: hexToRgb(color),
      deep: hexToRgb(deep),
      mate: hexToRgb(mate ?? color),
    }));
    const random = createRandom(12);
    this.diagonal = Math.sqrt(width * height * FLAT);
    const gapX = unit * 1.08;
    const gapY = unit * 0.6;
    for (let row = -1; row * gapY < height + unit; row++) {
      for (let column = -1; column * gapX < width + unit; column++) {
        const x = (column + (row & 1 ? 0.5 : 0) + (random() - 0.5) * 0.95) * gapX;
        const y = (row + (random() - 0.5) * 1.3) * gapY;
        this.seeds.push({
          x,
          y,
          size: 0.62 + random() ** 1.3 * 0.72,
          shape: Math.floor(random() * shapeCount),
          tint: random(),
          order: random(),
          hasFlower: random() < 0.34,
          reaches: this.reachesOf(x, y),
        });
      }
    }
    this.seeds.sort((a, b) => a.y - b.y);
  }

  /** 이 멤버의 숲이 (x, y)를 덮으려면 반지름이 얼마여야 하는지 */
  reachAt(index: number, x: number, y: number) {
    const [dx, dy] = [x - this.members[index].x, y - this.members[index].y];
    return this.isRound ? roundReach(index, dx, dy) : reachOf(index, dx, dy * FLAT, this.diagonal);
  }

  private reachesOf(x: number, y: number) {
    return this.members.map((_, i) => this.reachAt(i, x, y));
  }

  /** 덤불이 옮겨 간 자리에 맞춰 자리마다 덮이는 때를 다시 계산합니다. */
  place(groves: Point[]) {
    this.members = this.members.map((member, i) => ({ ...member, ...groves[i] }));
    for (const seed of this.seeds) seed.reaches = this.reachesOf(seed.x, seed.y);
  }

  /** 두 숲이 얼마나 맞닿았는지 (0: 떨어짐, 1: 겹침) */
  private touch(a: number, b: number, radii: number[]) {
    const [p, q] = [this.members[a], this.members[b]];
    const distance = Math.hypot(p.x - q.x, (p.y - q.y) * FLAT);
    return smoothstep(0.8, 1.05, (radii[a] + radii[b]) / distance);
  }

  /** cores는 castles(성의 자리) 둘레에 제 색으로 지키는 땅의 반지름입니다. */
  puffs(radii: number[], cores: number[], castles: Point[]): Puff[] {
    const result: Puff[] = [];
    for (const [id, seed] of this.seeds.entries()) {
      // 이 자리에 가장 가까운 숲(owner)과 그다음 숲(next)을 찾습니다.
      let owner = -1;
      let next = -1;
      const insides = seed.reaches.map((reach, i) => {
        const inside = 1 - reach / radii[i];
        if (!cores[i]) return inside;
        const [dx, dy] = [seed.x - castles[i].x, (seed.y - castles[i].y) * FLAT];
        const near = Math.hypot(dx, dy) / (cores[i] * coreEdge(Math.atan2(dy, dx), i));
        return near < 1 ? Math.max(inside, 1 + BLEND_WIDTH * Math.min(1, 2 * (1 - near))) : inside;
      });
      for (let i = 0; i < insides.length; i++) {
        if (owner < 0 || insides[i] > insides[owner]) {
          next = owner;
          owner = i;
        } else if (next < 0 || insides[i] > insides[next]) {
          next = i;
        }
      }
      const depth = owner < 0 ? 0 : insides[owner];
      if (depth <= 0) continue;
      const grown = clamp((depth - seed.order * 0.06) / 0.12);
      if (grown <= 0.05) continue;

      const own = this.colors[owner];
      let { color: main, deep: dark, mate } = own;
      if (next >= 0) {
        // 맞닿은 숲끼리는 경계에서 반반, 안쪽으로 갈수록 제 색이 되도록 이어 줍니다.
        const gap = depth - insides[next] + (seed.order - 0.5) * 0.16;
        const blend = 0.5 * (1 - smoothstep(0, BLEND_WIDTH, gap)) * this.touch(owner, next, radii);
        const other = this.colors[next];
        main = mixHue(own.color, other.color, blend);
        dark = mixHue(own.deep, other.deep, blend);
        mate = mixHue(own.mate, other.mate, blend);
      }
      const { tint } = seed;
      const isMate = tint > 0.76;
      const base = isMate ? mate : main;
      const shade = isMate ? mix(mate, dark, 0.45) : dark;
      const color =
        tint < 0.3 ? mix(base, MILK, 0.5) : tint > 0.6 && !isMate ? mix(base, dark, 0.3) : base;
      const deep = tint < 0.3 ? mix(shade, main, 0.55) : shade;
      result.push({
        id,
        fullRadius: this.unit * seed.size,
        x: seed.x,
        y: seed.y,
        radius: this.unit * seed.size * (1 - Math.pow(1 - grown, 3)),
        color,
        deep,
        flower: seed.hasFlower ? FLOWER : null,
        shape: seed.shape,
        owner,
        distance: Math.hypot(seed.x - this.members[owner].x, seed.y - this.members[owner].y),
      });
    }
    return result;
  }
}
