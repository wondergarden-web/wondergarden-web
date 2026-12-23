import { clamp, hexToRgb, mix, smoothstep, type Rgb } from "./color";
import type { GardenMember } from "./flower-field";
import { createRandom } from "./random";

const CREAM: Rgb = [255, 246, 224];
const MEADOW: Rgb = [170, 205, 128];
const MEADOW_DEEP: Rgb = [112, 164, 104];
const FLOWER: Rgb = [255, 255, 252];

type Seed = {
  x: number;
  y: number;
  size: number;
  shape: number;
  /** 덤불마다 조금씩 다른 색: 옅음 / 제 색 / 풀이 섞임 */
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
  private readonly colors: { color: Rgb; deep: Rgb }[];

  constructor(
    width: number,
    height: number,
    private readonly members: GardenMember[],
    private readonly unit: number,
    shapeCount: number,
  ) {
    this.colors = members.map(({ color, deep }) => ({
      color: hexToRgb(color),
      deep: hexToRgb(deep),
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
      let total = 0;
      const color: Rgb = [0, 0, 0];
      const deep: Rgb = [0, 0, 0];
      for (let i = 0; i < this.members.length; i++) {
        const member = this.members[i];
        const distance = Math.hypot(seed.x - member.x, (seed.y - member.y) * 1.22);
        const inside = 1 - distance / radii[i];
        if (inside <= 0) continue;
        depth = Math.max(depth, inside);
        const weight = Math.pow(inside, 1.7) + 0.002;
        total += weight;
        for (let c = 0; c < 3; c++) {
          color[c] += this.colors[i].color[c] * weight;
          deep[c] += this.colors[i].deep[c] * weight;
        }
      }
      if (total === 0) continue;
      const grown = clamp((depth - seed.order * 0.1) / 0.12);
      if (grown <= 0.05) continue;

      for (let c = 0; c < 3; c++) {
        color[c] /= total;
        deep[c] /= total;
      }
      // 가장자리일수록 들판의 풀색이 섞입니다.
      const wild = (1 - smoothstep(0, 0.42, depth)) * 0.62 * seed.order;
      const pale = seed.tint < 0.28 ? 0.55 : seed.tint < 0.45 ? 0.24 : 0;
      const grassy = seed.tint > 0.78 ? 0.34 : 0;
      // 보라나 분홍에 풀색을 많이 섞으면 탁한 회색이 되므로 덜 섞습니다.
      const clash = clamp((Math.min(color[0], color[2]) - color[1]) / 24);
      const green = Math.max(wild, grassy) * (1 - 0.75 * clash);
      result.push({
        x: seed.x,
        y: seed.y,
        radius: this.unit * seed.size * (1 - Math.pow(1 - grown, 3)),
        color: mix(mix(color, CREAM, pale), MEADOW, green),
        deep: mix(mix(deep, color, pale), MEADOW_DEEP, green),
        flower: seed.hasFlower ? FLOWER : null,
        shape: seed.shape,
      });
    }
    return result;
  }
}
