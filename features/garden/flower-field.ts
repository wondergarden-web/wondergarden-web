import {
  clamp,
  hexToRgb,
  hueGap,
  mix,
  mixHue,
  shiftHue,
  smoothstep,
  WHITE,
  type Rgb,
} from "./color";
import type { PetalTheme } from "./garden-theme";
import type { FlowerColor } from "./palette";
import type { Point } from "./layout";
import { createRandom } from "./random";
import { coreEdge, reachOf } from "./spread";

export type GardenMember = Point & FlowerColor;

// 톤마다 [간격, 길이, 폭 비율, 이 밝기부터 그림]
const LAYERS: [number, number, number, number][] = [
  [9.6, 22, 0.44, -9],
  [9.4, 17.5, 0.4, 0.3],
  [8.6, 14, 0.4, 0.54],
  [8.6, 10.5, 0.42, 0.79],
];
const CLUMP = 92;
/** 그라데이션의 두 끝이 제 색에서 벗어난 각도 */
const HUE_SWING = 34;
/** 가장자리 잎이 돋는 때의 차이. 바닥 잎은 거의 함께 돋아야 구멍이 나지 않습니다. */
const RAGGED_BASE = 0.03;
const RAGGED_TOP = 0.08;
/** 두 정원이 맞닿은 골짜기를 메우는 폭. 클수록 사이가 일찍 이어집니다. */
const JOIN = 0.5;
/** 멤버가 이만큼 바깥이면 색을 섞지 않습니다. */
const OUTSIDE = -0.4;
/** 이보다 깊은 곳을 정원의 안쪽으로 봅니다. */
const INNER_FROM = 0.12;
/** 두 색 사이를 미리 나눠 둔 칸 수 */
const RAMP = 24;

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
  order: number;
  /** near와 grouped를 계산했을 때의 덤불 자리 번호 */
  placed: number;
  /** 멤버마다, 꽃밭의 반지름이 얼마일 때 덮이는지. near는 꽃잎 자리, grouped는 덩어리 쪽으로 모은 자리 */
  near: number[];
  grouped: number[];
};

/** 한 덩어리로 묶어 그리는 꽃잎들 */
export type Bush = {
  clump: Clump;
  petals: Petal[];
  /** 꽃잎이 모두 들어가는 네모 */
  left: number;
  top: number;
  right: number;
  bottom: number;
  /** 멤버마다, 꽃밭의 반지름이 얼마일 때 가운데가 덮이는지 */
  reaches: number[];
};

/** 지금 정원이 자란 정도 */
export type Growth = {
  /** 제 색으로 물든 넓이 */
  radii: number[];
  /** 초록 잎이 덮은 넓이. 자라는 동안에는 radii보다 앞서갑니다. */
  leaves: number[];
  /** castles(성의 자리) 둘레에 제 색으로 지키는 땅의 반지름 */
  cores: number[];
  castles: Point[];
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
  /** 0: 그늘, 1: 중간, 2: 빛, 3: 하이라이트. 0과 1로 테두리와 그림자를 만듭니다. */
  tone: number;
  /** 정원의 안쪽인지. 안쪽에서는 꽃잎 사이로 테두리가 비치지 않게 합니다. */
  isInner: boolean;
  /** 이 꽃잎 위에 얹을 작은 꽃의 색 */
  blossom: string | null;
};

/** 넓은 땅이 한 색으로 보이지 않게, 자리마다 옆 색으로 천천히 넘어가는 정도(-1~1) */
function tintAt(x: number, y: number, seed: number) {
  const wave =
    Math.sin(x * 0.0052 + seed * 1.9) + Math.sin(y * 0.0066 - x * 0.0024 + seed * 2.7) * 0.8;
  return clamp(wave / 1.5, -1, 1);
}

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

type MemberColor = { color: Rgb; deep: Rgb; sides: [Rgb, Rgb][]; seed: number };

/**
 * 꽃잎의 자리를 한 번만 뿌려 두고, 멤버별 반지름을 주면 지금 피어 있는 꽃잎을 돌려줍니다.
 * 꽃잎의 순서는 끝까지 바뀌지 않으므로 번지는 동안 앞뒤가 뒤집히지 않습니다.
 */
export class FlowerField {
  /** 뒤에 있는 덩어리부터 */
  readonly bushes: Bush[] = [];
  private readonly colors: MemberColor[];
  /** 멤버 둘씩, 앞 멤버의 색에서 뒤 멤버의 색까지 */
  private readonly ramps: { color: Rgb; deep: Rgb }[][][];
  /** 덤불의 자리가 바뀔 때마다 늘어납니다. */
  private placed = 0;
  private readonly diagonal: number;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private members: GardenMember[],
    private readonly theme: PetalTheme,
    private readonly isRound = false,
  ) {
    this.diagonal = Math.sqrt(width * height);
    this.colors = members.map((member, index) => ({
      color: hexToRgb(member.color),
      deep: hexToRgb(member.deep),
      // 색상환에서 양옆에 있는 색. 그라데이션의 두 끝입니다.
      sides: (member.swing ?? [-HUE_SWING, HUE_SWING]).map((turn): [Rgb, Rgb] => [
        shiftHue(hexToRgb(member.color), turn),
        shiftHue(hexToRgb(member.deep), turn),
      ]),
      seed: index * 2.1 + 1,
    }));
    this.ramps = this.colors.map((from) => this.colors.map((to) => rampOf(from, to, theme.bridge)));
    this.scatter();
  }

  private scatter() {
    const random = createRandom(5);
    const clumps = this.createClumps(random);
    const bushes = new Map(
      clumps.map((clump): [Clump, Bush] => [
        clump,
        {
          clump,
          petals: [],
          left: clump.x,
          top: clump.y,
          right: clump.x,
          bottom: clump.y,
          reaches: this.reachesOf(clump.x, clump.y),
        },
      ]),
    );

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
          const bush = bushes.get(clump);
          if (!bush) continue;
          bush.left = Math.min(bush.left, x);
          bush.top = Math.min(bush.top, y);
          bush.right = Math.max(bush.right, x);
          bush.bottom = Math.max(bush.bottom, y);
          bush.petals.push({
            x,
            y,
            cos: Math.cos(angle),
            sin: Math.sin(angle),
            length: petalLength,
            width: petalLength * ratio * (0.55 + flat * 0.75),
            bend: (extra - 0.5) * 0.5,
            tone,
            order,
            placed: -1,
            near: [],
            grouped: [],
          });
        }
      }
    });
    this.bushes.push(...[...bushes.values()].filter(({ petals }) => petals.length > 0));
    this.bushes.sort((a, b) => a.clump.z - b.clump.z);
  }

  /** 이 자리의 꽃잎이 멤버마다 언제 덮이는지 */
  private coverOf(x: number, y: number, clump: Clump) {
    // 덩어리 쪽으로 많이 모을수록 가장자리가 몽글몽글해집니다.
    const pull = this.isRound ? 0.38 : 0.2;
    return {
      near: this.reachesOf(x, y),
      grouped: this.reachesOf(x + (clump.x - x) * pull, y + (clump.y - y) * pull),
    };
  }

  /** 덤불이 옮겨 간 자리에 맞춰 덩어리마다 덮이는 때를 다시 계산합니다. */
  place(groves: Point[]) {
    this.members = this.members.map((member, i) => ({ ...member, ...groves[i] }));
    // 꽃잎은 수가 많아서, 그 덩어리를 다시 그릴 때 계산합니다.
    this.placed++;
    for (const bush of this.bushes) bush.reaches = this.reachesOf(bush.clump.x, bush.clump.y);
  }

  /** 이 멤버의 꽃밭이 (x, y)를 덮으려면 반지름이 얼마여야 하는지 */
  reachAt(index: number, x: number, y: number) {
    const [dx, dy] = [x - this.members[index].x, (y - this.members[index].y) * 1.08];
    return this.isRound ? Math.hypot(dx, dy) : reachOf(index, dx, dy, this.diagonal);
  }

  private reachesOf(x: number, y: number) {
    return this.members.map((_, i) => this.reachAt(i, x, y));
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

  /**
   * 이 덩어리의 모습을 정하는 값들. 지난번에 그렸을 때와 비슷하면 다시 그리지 않아도 됩니다.
   * 값 하나가 0.01쯤 달라지면 눈에 보일 만큼 바뀝니다. 아직 꽃밭이 닿지 않았으면 null입니다.
   */
  stateOf(bush: Bush, { radii, leaves, cores, castles }: Growth): number[] | null {
    const state: number[] = [];
    let isNear = false;
    for (let i = 0; i < radii.length; i++) {
      const reach = bush.reaches[i];
      const leaf = insideOf(reach, leaves[i]);
      if (leaf > FAR) isNear = true;
      state.push(
        leaf,
        insideOf(reach, radii[i]),
        airinessOf(radii[i], this.diagonal) * 0.2,
        cores[i]
          ? Math.max(
              FAR,
              1 - Math.hypot(bush.clump.x - castles[i].x, bush.clump.y - castles[i].y) / cores[i],
            )
          : FAR,
      );
    }
    return isNear ? state : null;
  }

  /**
   * 이 덩어리에서 지금 피어 있는 꽃잎들. 뒤에 깔리는 것부터입니다.
   * 자라는 동안에는 leaves가 앞서가서, 초록이 먼저 넓어지고 조금 뒤에 안쪽부터 제 색으로 물듭니다.
   */
  blooms({ clump, petals }: Bush, { radii, leaves, cores, castles }: Growth): Bloom[] {
    const { theme } = this;
    const result: Bloom[] = [];
    const count = this.members.length;
    const waviness = this.isRound ? 0.15 : 0.05;
    const ragged = smoothstep(20, 90, Math.max(...radii));
    const spread = radii.map((radius) => smoothstep(40, 170, radius));
    // 넓게 번질수록 그늘을 걷어 내 무거워 보이지 않게 합니다.
    const airiness = radii.map((radius) => airinessOf(radius, this.diagonal));
    const weights = new Array<number>(count).fill(0);

    for (const petal of petals) {
      const { tone } = petal;
      if (petal.placed !== this.placed) {
        petal.placed = this.placed;
        Object.assign(petal, this.coverOf(petal.x, petal.y, clump));
      }
      let depth = -9; // 중심에 가까울수록 1
      let ripe = -9; // depth와 같지만 꽃이 핀 넓이로 셉니다.
      let best = -9;
      let total = 0;
      let core = 0;
      let air = 0;
      let owner = 0;

      for (let i = 0; i < count; i++) {
        const k = spread[i];
        const wobble = 1 + edgeNoise(clump.x, clump.y, this.colors[i].seed) * waviness * k;
        const reach = (petal.near[i] * (1 - k) + petal.grouped[i] * k) * wobble;
        let inside = 1 - reach / Math.max(radii[i], leaves[i]);
        let ownRipe = 1 - reach / radii[i];
        if (cores[i]) {
          // 꽃 덩어리를 따라 들쭉날쭉하게 남고, 가장자리에서는 옆 색과 섞입니다.
          const dx = petal.x * 0.45 + clump.x * 0.55 - castles[i].x;
          const dy = (petal.y * 0.45 + clump.y * 0.55 - castles[i].y) * 1.08;
          const near = Math.hypot(dx, dy) / (cores[i] * coreEdge(Math.atan2(dy, dx), i));
          const kept = 0.25 + 2.6 * (1 - near) + clump.hue * 0.5;
          if (near < 1 && kept > inside) {
            inside = kept;
            ownRipe = 1;
          }
        }
        weights[i] = 0;
        if (inside <= OUTSIDE) continue;
        if (inside > best) {
          best = inside;
          owner = i;
        }
        depth = join(depth, inside);
        ripe = join(ripe, ownRipe);
        weights[i] = Math.pow(Math.max(0, inside), 1.4) + 0.002 * Math.min(1, 1 - inside / OUTSIDE);
        total += weights[i];
        core += smoothstep(0.15, 0.95, inside) * weights[i];
        air += airiness[i] * weights[i];
      }
      if (total === 0 || depth <= 0) continue;

      const pop = clamp(
        (depth - petal.order * (tone < 2 ? RAGGED_BASE : RAGGED_TOP) * ragged - tone * 0.008) /
          0.04,
      );
      if (pop <= 0) continue;

      const { outer, inner } = this.blend(petal, weights, total);
      const lift = (air / total) * theme.airiness;
      const richness = clamp((core / total) * 0.75 + clump.hue * 0.45) * (1 - 0.55 * lift);
      const full = toneColor(tone, outer, inner, theme.shade, richness, lift);
      const open = smoothstep(0.01, 0.2, ripe + clump.hue * 0.05 + (petal.order - 0.5) * 0.06);
      const scale = (0.86 + 0.14 * smoothstep(0, 0.3, depth)) * (1 - Math.pow(1 - pop, 3));
      const [r, g, b] = bloomColor(theme.bud[tone], full, open, theme.milk);

      result.push({
        x: petal.x,
        y: petal.y,
        cos: petal.cos,
        sin: petal.sin,
        length: petal.length * scale,
        width: petal.width * scale,
        bend: petal.bend,
        order: petal.order,
        tone,
        isInner: depth > INNER_FROM,
        blossom:
          tone === 2 && open > 0.55 && petal.order < theme.blossom
            ? (this.members[owner].blossom ?? null)
            : null,
        color: `rgb(${(r + 0.5) | 0},${(g + 0.5) | 0},${(b + 0.5) | 0})`,
      });
    }
    return result;
  }

  /**
   * 이 자리를 나눠 가진 멤버들의 색을 섞습니다.
   * 단순 평균은 탁해지므로, 둘씩 짝지어 색상환을 따라 이어 둔 색(ramps)을 씁니다.
   */
  private blend(petal: Petal, weights: number[], total: number) {
    const outer: Rgb = [0, 0, 0];
    const inner: Rgb = [0, 0, 0];
    let pairs = 0;
    let most = 0;
    for (let i = 0; i < weights.length; i++) {
      if (weights[i] === 0) continue;
      most = Math.max(most, weights[i]);
      for (let j = i + 1; j < weights.length; j++) {
        if (weights[j] === 0) continue;
        const force = weights[i] * weights[j];
        const step = Math.round((weights[j] / (weights[i] + weights[j])) * RAMP);
        const { color, deep } = this.ramps[i][j][step];
        pairs += force;
        for (let c = 0; c < 3; c++) {
          outer[c] += color[c] * force;
          inner[c] += deep[c] * force;
        }
      }
    }
    // 그라데이션은 제 땅에서만 또렷하고, 경계에서는 이어 둔 색이 보이게 옅어집니다.
    const calm = pairs > 0 ? smoothstep(0.5, 0.9, most / total) : 1;
    for (let c = 0; c < 3; c++) {
      if (pairs > 0) {
        outer[c] /= pairs;
        inner[c] /= pairs;
      }
      for (let i = 0; i < weights.length; i++) {
        if (weights[i] === 0) continue;
        const own = this.colors[i];
        const part = weights[i] / total;
        if (pairs === 0) {
          outer[c] += own.color[c] * part;
          inner[c] += own.deep[c] * part;
        }
        const tint = tintAt(petal.x, petal.y, own.seed);
        const side = own.sides[tint < 0 ? 0 : 1];
        const swing = Math.abs(tint) * 0.85 * part * calm;
        outer[c] += (side[0][c] - own.color[c]) * swing;
        inner[c] += (side[1][c] - own.deep[c]) * swing;
      }
    }
    return { outer, inner };
  }
}

/** 꽃밭이 이보다 멀면 덩어리의 모습에 영향을 주지 않습니다. */
const FAR = -0.5;
/** 작은 꽃밭도 화면의 거리로 비교하도록 나누는 값의 최솟값(px) */
const NEAR_SIZE = 260;

/** 덩어리의 가운데가 꽃밭 안으로 들어온 정도. 깊은 곳일수록 모습이 천천히 바뀌므로 눌러 줍니다. */
function insideOf(reach: number, radius: number) {
  const inside = Math.max(FAR, (radius - reach) / Math.max(radius, NEAR_SIZE));
  return inside < 0.3 ? inside : 0.3 + (inside - 0.3) * 0.35;
}

function airinessOf(radius: number, diagonal: number) {
  return smoothstep(0.1, 0.36, radius / diagonal);
}

/** 둘 중 큰 값. 비슷하면 조금 더 커져서, 두 정원이 맞닿은 사이가 먼저 메워집니다. */
function join(a: number, b: number) {
  const near = Math.max(0, JOIN - Math.abs(a - b)) / JOIN;
  return Math.max(a, b) + near * near * JOIN * 0.25;
}

/** 한 멤버의 색에서 다른 멤버의 색까지. 색상이 멀면 다리 색을 거칩니다. */
function rampOf(from: MemberColor, to: MemberColor, bridge: { color: Rgb; deep: Rgb }) {
  const isFar = hueGap(from.color, to.color) > 95;
  const between = (part: "color" | "deep", t: number) => {
    if (!isFar) return mixHue(from[part], to[part], t);
    return t < 0.5
      ? mixHue(from[part], bridge[part], t * 2)
      : mixHue(bridge[part], to[part], t * 2 - 1);
  };
  return Array.from({ length: RAMP + 1 }, (_, i) => ({
    color: between("color", i / RAMP),
    deep: between("deep", i / RAMP),
  }));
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
function bloomColor(bud: Rgb, full: Rgb, open: number, milk: number): Rgb {
  const pale = mix(full, WHITE, milk);
  return open < 0.5 ? mix(bud, pale, open * 2) : mix(pale, full, open * 2 - 1);
}
