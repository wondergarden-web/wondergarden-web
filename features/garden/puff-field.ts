import { clamp, hexToRgb, mix, mixHue, smoothstep, type Rgb } from "./color";
import type { GardenMember } from "./flower-field";
import { createRandom } from "./random";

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

/**
 * 덤불의 자리를 한 번만 정해 두고, 멤버별 반지름을 주면 지금 자라 있는 덤불을 돌려줍니다.
 * 위쪽(뒤)부터 그리는 순서라서 자라는 동안 앞뒤가 바뀌지 않습니다.
 */
export class PuffField {
  private readonly seeds: Seed[] = [];
  private readonly colors: { color: Rgb; deep: Rgb; mate: Rgb }[];

  constructor(
    width: number,
    height: number,
    private readonly members: GardenMember[],
    private readonly unit: number,
    shapeCount: number,
  ) {
    this.colors = members.map(({ color, deep, mate }) => ({
      color: hexToRgb(color),
      deep: hexToRgb(deep),
      mate: hexToRgb(mate ?? color),
    }));
    const random = createRandom(12);
    const gapX = unit * 1.08;
    const gapY = unit * 0.6;
    for (let row = -1; row * gapY < height + unit; row++) {
      for (let column = -1; column * gapX < width + unit; column++) {
        this.seeds.push({
          x: (column + (row & 1 ? 0.5 : 0) + (random() - 0.5) * 0.95) * gapX,
          y: (row + (random() - 0.5) * 1.3) * gapY,
          size: 0.62 + random() ** 1.3 * 0.72,
          shape: Math.floor(random() * shapeCount),
          tint: random(),
          order: random(),
          hasFlower: random() < 0.34,
        });
      }
    }
    this.seeds.sort((a, b) => a.y - b.y);
  }

  /** 두 숲이 얼마나 맞닿았는지 (0: 떨어짐, 1: 겹침) */
  private touch(a: number, b: number, radii: number[]) {
    const [p, q] = [this.members[a], this.members[b]];
    const distance = Math.hypot(p.x - q.x, (p.y - q.y) * FLAT);
    return smoothstep(0.92, 1.12, (radii[a] + radii[b]) / distance);
  }

  puffs(radii: number[]): Puff[] {
    const result: Puff[] = [];
    for (const [id, seed] of this.seeds.entries()) {
      // 이 자리에 가장 가까운 숲(owner)과 그다음 숲(next)을 찾습니다.
      let owner = -1;
      let next = -1;
      const insides = this.members.map((member, i) => {
        const distance = Math.hypot(seed.x - member.x, (seed.y - member.y) * FLAT);
        const angle = Math.atan2(seed.y - member.y, seed.x - member.x);
        // 동그랗지 않고 들쭉날쭉한 숲이 되도록 방향마다 반지름을 조금 바꿉니다.
        const ragged = 1 + Math.sin(angle * 3 + i * 2.1) * 0.08 + Math.sin(angle * 5 - i) * 0.05;
        return 1 - distance / (radii[i] * ragged);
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
      const grown = clamp((depth - seed.order * 0.1) / 0.12);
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
