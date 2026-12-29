import { clamp, hexToRgb, mix, smoothstep, WHITE, type Rgb } from "./color";
import type { PetalTheme } from "./garden-theme";
import type { FlowerColor } from "./palette";
import type { Point } from "./layout";
import { createRandom } from "./random";

export type GardenMember = Point & FlowerColor;

// 톤마다 [간격, 길이, 폭 비율, 이 밝기부터 그림]
const LAYERS: [number, number, number, number][] = [
  [9.6, 22, 0.44, -9],
  [9.4, 17.5, 0.4, 0.3],
  [8.6, 14, 0.4, 0.54],
  [8.6, 10.5, 0.42, 0.79],
];
const CLUMP = 92;

type Clump = { x: number; y: number; r: number; z: number; hue: number };
type Petal = {
  x: number;
  y: number;
  cos: number;
  sin: number;
  length: number;
  width: number;
  bend: number;
  tone: number;
  clump: Clump;
  order: number;
  isLeaf: boolean;
};

/** 화면에 그릴 꽃잎 한 장입니다. */
export type Bloom = {
  x: number;
  y: number;
  cos: number;
  sin: number;
  length: number;
  width: number;
  bend: number;
  order: number;
  color: string;
  /** 가장 아래에 깔리는 꽃잎. 테두리와 그림자를 만들 때 씁니다. */
  isBase: boolean;
  /** 이 꽃잎 위에 얹을 작은 꽃의 색 */
  blossom: string | null;
  /** 이 꽃잎이 속한 꽃밭 */
  owner: number;
};

function lightNoise(x: number, y: number) {
  const s = 1.7;
  return (
    Math.sin(x * 0.021 + s) * Math.sin(y * 0.024 - s * 1.3) +
    0.6 * Math.sin((x + y) * 0.043 + s * 2.1) * Math.sin((x - y) * 0.037 + s * 0.7)
  );
}

function edgeNoise(x: number, y: number, s: number) {
  return (
    Math.sin(x * 0.013 + s) * 0.5 +
    Math.sin(y * 0.017 - s * 1.7) * 0.5 +
    Math.sin((x + y) * 0.009 + s * 2.3) * 0.6 +
    Math.sin((x - y) * 0.027 + s) * 0.25
  );
}

/**
 * 꽃잎의 자리를 한 번만 뿌려 두고, 멤버별 반지름을 주면 지금 피어 있는 꽃잎을 돌려줍니다.
 * 꽃잎의 순서는 끝까지 바뀌지 않으므로 번지는 동안 앞뒤가 뒤집히지 않습니다.
 */
export class FlowerField {
  private readonly petals: Petal[] = [];
  private readonly colors: { color: Rgb; deep: Rgb; seed: number }[];
  private readonly diagonal: number;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly members: GardenMember[],
    private readonly theme: PetalTheme,
  ) {
    this.diagonal = Math.sqrt(width * height);
    this.colors = members.map((member, index) => ({
      color: hexToRgb(member.color),
      deep: hexToRgb(member.deep),
      seed: index * 2.1 + 1,
    }));
    this.scatter();
  }

  private scatter() {
    const random = createRandom(5);
    const clumps = this.createClumps(random);

    LAYERS.forEach(([gap, length, ratio, threshold], tone) => {
      for (let gridY = -60; gridY < this.height + 20; gridY += gap) {
        for (let gridX = -10; gridX < this.width + 20; gridX += gap) {
          const x = gridX + (random() - 0.5) * gap * 1.5;
          const y = gridY + (random() - 0.5) * gap * 1.5;
          const { clump, dx, dy, distance } = nearestClump(clumps, x, y);
          const order = random();
          const size = random();
          const turn = random();
          const flat = random();
          const extra = random();

          // 왼쪽 위에서 빛이 온다고 보고, 덩어리의 둥근 면에 따라 밝기를 정합니다.
          const light =
            0.46 -
            dx * 0.34 -
            dy * 0.46 +
            Math.sqrt(Math.max(0, 1 - distance)) * 0.2 +
            lightNoise(x, y) * 0.17;
          if (light + (order - 0.5) * 0.12 < threshold) continue;
          if (tone === 3 && size > 0.62) continue;

          const angle = Math.atan2(dy + 0.55, dx) + (turn - 0.5) * 2.5;
          const petalLength = length * (0.72 + size * 0.55);
          this.petals.push({
            x,
            y,
            cos: Math.cos(angle),
            sin: Math.sin(angle),
            length: petalLength,
            width: petalLength * ratio * (0.55 + flat * 0.75),
            bend: (extra - 0.5) * 0.5,
            tone,
            clump,
            order,
            isLeaf: tone === 2 && extra > 0.975,
          });
        }
      }
    });
  }

  private createClumps(random: () => number): Clump[] {
    const clumps: Clump[] = [];
    for (let row = -2; row * CLUMP * 0.78 < this.height + CLUMP; row++) {
      for (let column = -1; column * CLUMP < this.width + CLUMP; column++) {
        clumps.push({
          x: column * CLUMP + (row & 1 ? CLUMP / 2 : 0) + (random() - 0.5) * 52,
          y: row * CLUMP * 0.78 + (random() - 0.5) * 44,
          r: CLUMP * (0.5 + random() * 0.42),
          z: random(),
          hue: random() - 0.5,
        });
      }
    }
    // 멤버의 자리에는 항상 덩어리 하나가 가운데 놓입니다.
    for (const member of this.members) {
      for (let i = clumps.length - 1; i >= 0; i--) {
        if (Math.hypot(clumps[i].x - member.x, clumps[i].y - member.y) < CLUMP * 0.5) {
          clumps.splice(i, 1);
        }
      }
      clumps.push({ x: member.x, y: member.y, r: CLUMP * 0.72, z: 1.2, hue: 0 });
    }
    return clumps;
  }

  blooms(radii: number[]): Bloom[] {
    const { theme } = this;
    const result: Bloom[] = [];
    const ragged = smoothstep(20, 90, Math.max(...radii));
    const spread = radii.map((radius) => smoothstep(40, 170, radius));
    // 넓게 번질수록 그늘을 걷어 내 무거워 보이지 않게 합니다.
    const airiness = radii.map((radius) => smoothstep(0.1, 0.36, radius / this.diagonal));

    for (const petal of this.petals) {
      const { clump, tone } = petal;
      let depth = 0; // 중심에 가까울수록 1
      let total = 0;
      let core = 0;
      let air = 0;
      let owner = 0;
      const outer: Rgb = [0, 0, 0];
      const inner: Rgb = [0, 0, 0];

      for (let i = 0; i < this.members.length; i++) {
        const member = this.members[i];
        const k = spread[i];
        const near = Math.hypot(petal.x - member.x, (petal.y - member.y) * 1.08);
        const x = petal.x * 0.62 + clump.x * 0.38;
        const y = petal.y * 0.62 + clump.y * 0.38;
        const grouped = Math.hypot(x - member.x, (y - member.y) * 1.08);
        const wobble = 1 + edgeNoise(clump.x, clump.y, this.colors[i].seed) * 0.15 * k;
        const inside = 1 - ((near * (1 - k) + grouped * k) * wobble) / radii[i];
        if (inside <= 0) continue;

        if (inside > depth) {
          depth = inside;
          owner = i;
        }
        const weight = Math.pow(inside, 1.4) + 0.002;
        const { color, deep } = this.colors[i];
        total += weight;
        core += smoothstep(0.15, 0.95, inside) * weight;
        air += airiness[i] * weight;
        for (let c = 0; c < 3; c++) {
          outer[c] += color[c] * weight;
          inner[c] += deep[c] * weight;
        }
      }
      if (total === 0) continue;

      const pop = clamp((depth - petal.order * 0.2 * ragged - tone * 0.012) / 0.06);
      if (pop <= 0) continue;

      for (let c = 0; c < 3; c++) {
        outer[c] /= total;
        inner[c] /= total;
      }
      const lift = (air / total) * theme.airiness;
      const richness = clamp((core / total) * 0.75 + clump.hue * 0.45) * (1 - 0.55 * lift);
      const full = toneColor(tone, outer, inner, theme.shade, richness, lift);
      const open = smoothstep(0.1, 0.52, depth + clump.hue * 0.12 + (petal.order - 0.5) * 0.1);
      const scale = (0.7 + 0.3 * smoothstep(0, 0.4, depth)) * (1 - Math.pow(1 - pop, 3));
      const [r, g, b] =
        petal.isLeaf && open < 0.75 ? theme.leaf : bloomColor(theme.bud[tone], full, open);

      result.push({
        x: petal.x,
        y: petal.y,
        cos: petal.cos,
        sin: petal.sin,
        length: petal.length * scale,
        width: petal.width * scale,
        bend: petal.bend,
        order: petal.order,
        isBase: tone < 2,
        owner,
        blossom:
          tone === 2 && open > 0.55 && petal.order < theme.blossom
            ? (this.members[owner].blossom ?? null)
            : null,
        color: `rgb(${(r + 0.5) | 0},${(g + 0.5) | 0},${(b + 0.5) | 0})`,
      });
    }
    return result;
  }
}

function nearestClump(clumps: Clump[], x: number, y: number) {
  let best = { clump: clumps[0], dx: 0, dy: 0, distance: 0 };
  let bestHeight = -Infinity;
  for (const clump of clumps) {
    const dx = (x - clump.x) / clump.r;
    const dy = (y - clump.y) / (clump.r * 0.92);
    const distance = dx * dx + dy * dy;
    const height =
      distance < 1 ? clump.z + Math.sqrt(1 - distance) * 1.4 : clump.z - distance * 1.6;
    if (height > bestHeight) {
      bestHeight = height;
      best = { clump, dx, dy, distance };
    }
  }
  return best;
}

// 다 핀 꽃잎의 색
function toneColor(
  tone: number,
  outer: Rgb,
  inner: Rgb,
  shade: Rgb,
  richness: number,
  lift: number,
): Rgb {
  switch (tone) {
    case 0:
      return mix(
        mix(inner, shade, (0.34 + 0.16 * richness) * (1 - 0.62 * lift)),
        WHITE,
        0.1 * lift,
      );
    case 1:
      return mix(mix(outer, inner, 0.55 - 0.2 * lift + 0.45 * richness), shade, 0.05 * (1 - lift));
    case 2:
      return mix(mix(outer, inner, 0.35 * richness), WHITE, 0.12 + 0.1 * lift);
    default:
      return mix(outer, WHITE, 0.66 + 0.08 * lift);
  }
}

// 연둣빛 흰색 → 옅은 제 색 → 제 색
function bloomColor(bud: Rgb, full: Rgb, open: number): Rgb {
  const pale = mix(full, WHITE, 0.55);
  return open < 0.5 ? mix(bud, pale, open * 2) : mix(pale, full, open * 2 - 1);
}
