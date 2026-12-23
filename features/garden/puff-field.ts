import { clamp, hexToRgb, mix, type Rgb } from "./color";
import type { GardenMember } from "./flower-field";
import { createRandom } from "./random";

const MILK: Rgb = [255, 253, 249];
const FLOWER: Rgb = [255, 255, 252];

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
  x: number;
  y: number;
  radius: number;
  color: Rgb;
  deep: Rgb;
  flower: Rgb | null;
  shape: number;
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

  puffs(radii: number[]): Puff[] {
    const result: Puff[] = [];
    for (const seed of this.seeds) {
      let depth = 0;
      let owner = -1;
      let best = -Infinity;
      for (let i = 0; i < this.members.length; i++) {
        const member = this.members[i];
        const distance = Math.hypot(seed.x - member.x, (seed.y - member.y) * 1.22);
        const angle = Math.atan2(seed.y - member.y, seed.x - member.x);
        // 동그랗지 않고 들쭉날쭉한 숲이 되도록 방향마다 반지름을 조금 바꿉니다.
        const ragged = 1 + Math.sin(angle * 3 + i * 2.1) * 0.08 + Math.sin(angle * 5 - i) * 0.05;
        const inside = 1 - distance / (radii[i] * ragged);
        if (inside <= 0) continue;
        depth = Math.max(depth, inside);
        // 두 숲이 만나는 곳에서는 양쪽 덤불이 서로 섞여 자랍니다.
        const luck = (seed.order * (i + 2) * 7.13 + seed.tint * 3.7) % 1;
        const score = inside + luck * 0.34;
        if (score > best) {
          best = score;
          owner = i;
        }
      }
      if (owner < 0) continue;
      const grown = clamp((depth - seed.order * 0.1) / 0.12);
      if (grown <= 0.05) continue;

      const { color: main, deep: dark, mate } = this.colors[owner];
      const { tint } = seed;
      const isMate = tint > 0.76;
      const base = isMate ? mate : main;
      const shade = isMate ? mix(mate, dark, 0.45) : dark;
      const color =
        tint < 0.3 ? mix(base, MILK, 0.5) : tint > 0.6 && !isMate ? mix(base, dark, 0.3) : base;
      const deep = tint < 0.3 ? mix(shade, main, 0.55) : shade;
      result.push({
        x: seed.x,
        y: seed.y,
        radius: this.unit * seed.size * (1 - Math.pow(1 - grown, 3)),
        color,
        deep,
        flower: seed.hasFlower ? FLOWER : null,
        shape: seed.shape,
      });
    }
    return result;
  }
}
