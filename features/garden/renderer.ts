import { Bounce } from "./bounce";
import { clamp, smoothstep } from "./color";
import type { GardenMember } from "./flower-field";
import type { GardenTheme } from "./garden-theme";
import type { Point } from "./layout";
import { CASTLE_MS, GROVE_MS, takenOf, type Places } from "./push";

export type Canvas = HTMLCanvasElement | OffscreenCanvas;
export type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/** 성이 처음 자리에서 옮겨 간 거리. 멤버의 순서입니다. */
export type OnShift = (shifts: Point[]) => void;
export type CreateCanvas = (width: number, height: number) => Canvas;

export type GardenScene = {
  width: number;
  height: number;
  pixelRatio: number;
  members: GardenMember[];
  /** 성의 기본 배율 */
  castleScale: number;
  /** 제목이 놓인 왼쪽 위 영역. 이 안에는 꽃을 그리지 않습니다. */
  clear: { right: number; bottom: number } | null;
  theme: GardenTheme;
  /** 이 멤버의 성만 그립니다. 없으면 모두 그립니다. */
  onlyCastle?: number;
  /** 이 멤버의 숲만 출렁입니다. 내 정원만 자라는 화면에서 씁니다. 없으면 모두 함께 출렁입니다. */
  onlyBounce?: number;
  /** 이번에 자란 숲만 출렁입니다. 정원을 하나씩 눌러 키우는 첫 화면에서 씁니다. */
  onlyGrown?: boolean;
  /** 여러 방향으로 뻗지 않고 둥글게 키웁니다. 완성된 모습을 정해 둔 첫 화면의 예시에서만 씁니다. */
  isRound?: boolean;
  /** 움직임을 줄이도록 설정한 사람에게는 출렁이지 않고 자랍니다. */
  isCalm: boolean;
};

/** 성은 크기가 계속 바뀌므로 두 배로 크게 그려 두고 줄여 써서 선명하게 합니다. */
export const CASTLE_SHARPNESS = 2;
// 성은 점유율 1%까지 가장 작고, 20%에서 가장 큽니다.
const CASTLE_MIN = 0.72;
const CASTLE_FROM = 0.01;
const CASTLE_FULL = 0.2;

/** 덤불마다 흔들리기 시작하는 때를 흩어 놓는 폭. 물결이 이만큼(px) 가는 시간 안에서 제각각 시작합니다. */
const SCATTER = 1300;
/** 덤불마다 다른 세기(0.25~1.25). luck과 순서가 얽히지 않게 뒤섞습니다. */
const powerOf = (luck: number) => 0.25 + ((luck * 7.31) % 1);

/** 화면이 얼마나 덮였는지 셀 때 재어 보는 점의 수(가로, 세로) */
const PROBES = [40, 24];

/** 평소에 숲이 번지는 빠르기(ms). 작을수록 빨리 따라갑니다. */
const GROW_MS = 110;
// 출렁이는 동안에는 숲이 천천히 뻗어 나갑니다. 목표를 넘었다가 줄어들지 않게 합니다.
const SPRING_SPEED = Math.PI * 2 * 1.5;
const SPRING_DAMPING = 1;
const SPRING_STEP = 1 / 120;
/** 자란 숲과, 옆에서 덩달아 흔들리는 숲의 세기 */
const GROW_POWER = 1;
const NEIGHBOR_POWER = 0.35;
const GROWN_SHARE = 0.0005;
// 노트와 산타: 초록 잎이 먼저 넓어지고, 제 색은 천천히 따라 물듭니다.
const LEAF_MS = 200;
const BLOOM_MS = 300;
const WITHER_MS = 130;

/**
 * 꽃밭이 자라는 움직임을 맡습니다. 그리는 방법은 디자인마다 다른 하위 클래스가 정합니다.
 * 웹 워커와 일반 화면 양쪽에서 쓸 수 있습니다.
 */
export abstract class GardenRenderer {
  protected readonly context: Context;
  protected scene!: GardenScene;
  protected radii: number[] = [];
  /** 초록 잎이 덮은 넓이. 노트와 산타에서만 radii보다 앞서갑니다. */
  protected leaves: number[] = [];
  /** 초록 잎이 먼저 넓어지고 나중에 제 색으로 물드는지 */
  protected readonly leafFirst: boolean = false;
  /** 지금 성이 있는 자리와 덤불의 가운데. 큰 정원에 밀리면 scene.members의 처음 자리에서 벗어납니다. */
  protected spots: Point[] = [];
  protected groves: Point[] = [];
  /** 덤불이 놓인 자리마다 한 번 재어 둔, 화면의 점들이 덮이는 순서 */
  private probes: Float64Array[] = [];
  private probedAt: Point[] | null = null;
  private shiftedAt: Point[] | null = null;
  private slide: { from: Places; to: Places; start: number } | null = null;
  private speeds: number[] = [];
  private bounces: Bounce[] = [];
  protected now = 0;
  /** 큰 정원에 둘러싸여도 성 둘레에 제 색으로 남는 땅의 반지름. 0이면 따로 지키지 않습니다. */
  protected cores: number[] = [];
  private shares: number[] = [];
  private pulse = 0;
  /** 마지막으로 출렁였을 때의 점유율. 그 뒤로 자란 숲을 크게 흔듭니다. */
  private pulsedShares: number[] = [];
  private isReady = false;
  private frame = 0;
  private lastTime = 0;

  constructor(
    private readonly canvas: Canvas,
    protected readonly createCanvas: CreateCanvas,
    private readonly onShift?: OnShift,
  ) {
    this.context = getContext(canvas);
  }

  /** 화면 크기나 멤버가 바뀌었을 때 한 번만 준비할 것들 */
  protected abstract prepare(scene: GardenScene): void;
  /** 덤불이 옮겨 간 자리(groves)에 맞춰 숲이 덮는 곳을 다시 계산합니다. */
  protected abstract settle(): void;
  /** isHurried면 움직이는 중이라 덜 급한 그림은 미뤄도 됩니다. 미룬 것이 있으면 true를 돌려줍니다. */
  protected abstract paint(isHurried: boolean): boolean;
  /** 이 멤버의 숲이 (x, y)를 덮으려면 반지름이 얼마여야 하는지 */
  protected abstract reachAt(index: number, x: number, y: number): number;
  protected abstract radiusOf(share: number): number;
  protected abstract shareOf(radius: number): number;

  setScene(scene: GardenScene) {
    const isSameCrowd = this.isReady && this.scene.members.length === scene.members.length;
    // 화면 크기만 바뀌었다면 다시 피우지 않고 지금 넓이를 그대로 옮깁니다.
    const grown = isSameCrowd ? this.radii.map((r) => this.shareOf(r)) : scene.members.map(() => 0);
    this.scene = scene;
    this.spots = scene.members.map(({ x, y }) => ({ x, y }));
    this.groves = this.spots;
    this.slide = null;
    this.canvas.width = Math.round(scene.width * scene.pixelRatio);
    this.canvas.height = Math.round(scene.height * scene.pixelRatio);
    this.prepare(scene);
    this.isReady = true;
    this.radii = grown.map((share) => this.radiusOf(share));
    this.leaves = [...this.radii];
    this.speeds = grown.map(() => 0);
    if (!isSameCrowd) this.bounces = grown.map(() => new Bounce());
    this.now = performance.now();
    this.repaint();
    this.start();
  }

  /**
   * 멤버별 점유율(0~1)을 바꿉니다. instant면 자라는 과정 없이 바로 보여 줍니다.
   * pulse가 바뀌면 숲이 한 번 출렁입니다. 바뀌지 않으면 조용히 자랍니다.
   */
  setShares(shares: number[], instant: boolean, pulse: number, places?: Places) {
    if (this.isReady && places?.castles.length === this.spots.length) this.slideTo(places, instant);
    const isPulsed = pulse !== this.pulse;
    this.pulse = pulse;
    this.shares = shares;
    // 처음 받은 넓이는 자란 것이 아니라 원래 있던 숲입니다.
    if (this.pulsedShares.length !== shares.length) this.pulsedShares = shares;
    if (instant && this.isReady) {
      this.cores = this.coreTargets();
      this.radii = this.targets();
      this.leaves = [...this.radii];
      this.speeds = shares.map(() => 0);
      this.repaint();
      return;
    }
    if (isPulsed && pulse > 0) this.kick();
    // 줄어든 숲은 그 넓이부터 다시 자란 것으로 셉니다.
    else this.pulsedShares = shares.map((share, i) => Math.min(share, this.pulsedShares[i]));
    this.start();
  }

  /** 성과 덤불을 새 자리로 미끄러뜨립니다. */
  private slideTo(to: Places, instant: boolean) {
    const now: Places = { castles: this.spots, groves: this.groves };
    const goal = this.slide?.to ?? now;
    const isSame = (a: Point[], b: Point[]) =>
      a.every(({ x, y }, i) => Math.hypot(x - b[i].x, y - b[i].y) < 0.5);
    if (isSame(to.castles, goal.castles) && isSame(to.groves, goal.groves)) return;
    if (instant || this.scene.isCalm) {
      this.slide = null;
      this.spots = to.castles;
      this.groves = to.groves;
      this.settle();
    } else {
      this.slide = { from: now, to, start: performance.now() };
    }
  }

  /** 미끄러지는 중이면 이번 장면의 자리로 옮기고 true를 돌려줍니다. */
  private keepSliding(time: number) {
    if (!this.slide) return false;
    const { from, to, start } = this.slide;
    const between = (a: Point[], b: Point[], way: number) =>
      a.map(({ x, y }, i) => ({ x: x + (b[i].x - x) * way, y: y + (b[i].y - y) * way }));
    // 덤불은 바로 밀려나고, 성은 버티다가 천천히 따라갑니다.
    const grove = clamp((time - start) / GROVE_MS);
    const castle = clamp((time - start) / CASTLE_MS);
    const held = castle < 0.5 ? 4 * castle ** 3 : 1 - (2 - 2 * castle) ** 3 / 2;
    this.spots = between(from.castles, to.castles, held);
    const groves = between(from.groves, to.groves, 1 - (1 - grove) ** 3);
    if (groves.some(({ x, y }, i) => x !== this.groves[i].x || y !== this.groves[i].y)) {
      this.groves = groves;
      this.settle();
    }
    if (castle === 1) this.slide = null;
    return true;
  }

  /** 넓어진 숲은 크게, 나머지는 덩달아 작게 출렁입니다. */
  private kick() {
    if (!this.isReady || this.scene.isCalm) return;
    const changes = this.shares.map((share, i) => share - (this.pulsedShares[i] ?? 0));
    this.pulsedShares = this.shares;
    // 자란 숲 없이 흔들기만 할 때는 모두 크게 흔듭니다.
    const isAnyGrown = changes.some((change) => change >= GROWN_SHARE);
    const now = performance.now();
    const { onlyBounce, onlyGrown } = this.scene;
    this.bounces.forEach((bounce, i) => {
      if (onlyBounce !== undefined && i !== onlyBounce) return;
      const isGrown = !isAnyGrown || changes[i] >= GROWN_SHARE;
      if (onlyGrown && !isGrown) return;
      bounce.kick(now, isGrown ? GROW_POWER : NEIGHBOR_POWER);
    });
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.isReady = false;
  }

  /**
   * 이 멤버의 숲에서 성으로부터 distance만큼 떨어진 곳이 지금 부푼 정도.
   * luck(0~1)은 덤불마다 다른 값입니다. 물결처럼 한꺼번에 번지지 않도록 시작하는 때와 세기를 흩어 놓습니다.
   */
  protected bounceAt(index: number, distance = 0, luck?: number) {
    // 노트와 산타의 성은 튀지 않고 가만히 있습니다.
    if (this.scene.isCalm || (this.leafFirst && luck === undefined)) return 0;
    const bounce = this.bounces[index];
    if (!bounce) return 0;
    if (luck === undefined) return bounce.at(this.now, distance);
    return bounce.at(this.now, distance * 0.3 + luck * SCATTER) * powerOf(luck);
  }

  /** 성 그림을 밑변에 붙인 채 눌렀다 늘였다 하며 그립니다. */
  protected drawCastle(
    castle: Canvas,
    index: number,
    x: number,
    baseline: number,
    size: { width: number; height: number; originX: number; originY: number },
  ) {
    const scale = this.castleScaleOf(index);
    const bounce = this.bounceAt(index);
    const wide = scale * (1 - bounce * 0.2);
    const tall = scale * (1 + bounce * 0.3);
    const hop = Math.max(0, bounce) * 16 * scale;
    this.context.drawImage(
      castle,
      x - size.originX * wide,
      baseline - hop - size.originY * tall,
      size.width * wide,
      size.height * tall,
    );
  }

  protected castleScaleOf(index: number) {
    const share = this.shareOf(this.radii[index]);
    const growth = clamp((share - CASTLE_FROM) / (CASTLE_FULL - CASTLE_FROM));
    return this.scene.castleScale * (CASTLE_MIN + (1 - CASTLE_MIN) * growth);
  }

  /** 뒤쪽(위쪽)에 있는 멤버부터의 순서 */
  protected backToFront() {
    const { members, onlyCastle } = this.scene;
    return members
      .map((_, i) => i)
      .filter((i) => onlyCastle === undefined || i === onlyCastle)
      .sort((a, b) => this.spots[a].y - this.spots[b].y);
  }

  protected fillRadial(x: number, y: number, radius: number, stops: [number, string][]) {
    const gradient = this.context.createRadialGradient(x, y, 0, x, y, radius);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    this.context.fillStyle = gradient;
    this.context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  /** 한 번만 그려 두고 계속 쓸 그림 */
  protected createLayer(
    width: number,
    height: number,
    scale: number,
    draw: (context: Context) => void,
  ) {
    const layer = this.createCanvas(Math.ceil(width * scale), Math.ceil(height * scale));
    const context = getContext(layer);
    context.scale(scale, scale);
    draw(context);
    return layer;
  }

  /** 점유율이 10%쯤부터는, 훨씬 큰 정원이 덮어 와도 성 둘레의 덤불 몇 개는 제 색을 지킵니다. */
  private coreTargets(): number[] {
    const { width, height } = this.scene;
    const bush = Math.sqrt(width * height) / 17;
    return this.scene.members.map((_, i) => {
      const share = this.shares[i] ?? 0;
      const rival = Math.max(0, ...this.shares.filter((_, j) => j !== i));
      const size = bush * (1.5 + 3.4 * Math.sqrt(share)) * smoothstep(0.05, 0.1, share);
      return size * smoothstep(0.35, 0.6, rival - share);
    });
  }

  private targets(): number[] {
    return this.scene.members.map((_, i) => {
      const share = this.shares[i] ?? 0;
      const grown = Math.max(this.radiusOf(share), this.radiusWithin(i, share));
      // 훨씬 큰 정원이 화면을 다 채워 가면 그 색에 점령당해서, 마지막에는 성만 남습니다.
      return Math.max(1, grown * (1 - takenOf(this.shares, i)));
    });
  }

  /**
   * 화면 안에서 덮인 넓이가 share가 되는 반지름. 한쪽이 화면 끝에 닿으면 넘친 만큼 반대쪽을 더 채우고,
   * 1이면 화면을 구석까지 다 채웁니다.
   */
  private radiusWithin(index: number, share: number) {
    if (share <= 0) return 0;
    if (this.probedAt !== this.groves) {
      this.probedAt = this.groves;
      this.probes = [];
    }
    const { width, height } = this.scene;
    const [columns, rows] = PROBES;
    this.probes[index] ??= Float64Array.from({ length: columns * rows }, (_, cell) =>
      this.reachAt(
        index,
        (((cell % columns) + 0.5) / columns) * width,
        ((Math.floor(cell / columns) + 0.5) / rows) * height,
      ),
    ).sort();
    const reaches = this.probes[index];
    const last = reaches.length - 1;
    const radius = reaches[Math.min(last, Math.floor(share * last))];
    // 가장자리의 잎은 늦게 돋으므로, 다 찰 때는 구석까지 넉넉하게 덮습니다.
    return radius * (1 + 0.5 * smoothstep(0.75, 1, share));
  }

  private repaint(isHurried = false) {
    const { width, height, pixelRatio } = this.scene;
    this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    // 캔버스 크기를 바꾸면 처음 값으로 돌아가므로 그릴 때마다 정합니다.
    this.context.imageSmoothingQuality = "high";
    this.context.clearRect(0, 0, width, height);
    const isBehind = this.paint(isHurried);
    // 이름표는 화면 쪽(DOM)에 있어서, 그린 성의 자리를 그대로 알려 줘야 함께 움직입니다.
    if (this.shiftedAt !== this.spots) {
      this.shiftedAt = this.spots;
      const { members } = this.scene;
      this.onShift?.(
        this.spots.map(({ x, y }, i) => ({ x: x - members[i].x, y: y - members[i].y })),
      );
    }
    return isBehind;
  }

  // 자랄 때만 그리고, 다 자라면 멈춥니다.
  private start() {
    if (this.frame || !this.isReady) return;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (time: number) => {
    this.frame = 0;
    if (!this.isReady) return;
    const elapsed = clamp(time - this.lastTime, 0, 80);
    this.lastTime = time;
    this.now = time;

    const { width, height, isCalm } = this.scene;
    const reach = Math.hypot(width, height);
    let moving = this.bounces
      .map((bounce) => bounce.isMoving(time, reach * 0.3 + SCATTER))
      .some(Boolean);
    if (this.keepSliding(time)) moving = true;
    this.cores = this.coreTargets().map((target, i) => {
      const gap = target - (this.cores[i] ?? 0);
      if (Math.abs(gap) < 0.5) return target;
      moving = true;
      return target - gap * Math.exp(-elapsed / GROW_MS / 2);
    });
    const targets = this.targets();
    if (this.leafFirst && !isCalm) {
      if (this.growLeaves(targets, elapsed)) moving = true;
      if (this.repaint(true)) moving = true;
      if (moving) this.frame = requestAnimationFrame(this.tick);
      return;
    }
    this.leaves = targets;
    this.radii = this.radii.map((radius, i) => {
      const gap = targets[i] - radius;
      if (Math.abs(gap) < 0.4 && Math.abs(this.speeds[i]) < 4) {
        this.speeds[i] = 0;
        return targets[i];
      }
      moving = true;
      // 뻗기 시작한 숲은 출렁임이 잦아든 뒤에도 같은 빠르기로 마저 뻗습니다.
      if (!isCalm && (this.bounces[i].isMoving(time, 0) || this.speeds[i] !== 0)) {
        return this.spring(i, radius, targets[i], elapsed / 1000);
      }
      this.speeds[i] = 0;
      return radius + gap * (1 - Math.exp(-elapsed / GROW_MS));
    });
    if (this.repaint(true)) moving = true;
    if (moving) this.frame = requestAnimationFrame(this.tick);
  };

  /** 초록 잎을 먼저 넓히고, 잎이 덮은 만큼 제 색으로 물들입니다. 아직 자라는 중이면 true입니다. */
  private growLeaves(targets: number[], elapsed: number) {
    let isGrowing = false;
    const follow = (value: number, target: number, time: number) => {
      const gap = target - value;
      if (Math.abs(gap) < 0.4) return target;
      isGrowing = true;
      return value + gap * (1 - Math.exp(-elapsed / time));
    };
    this.leaves = this.leaves.map((leaf, i) => {
      const target = targets[i];
      return follow(leaf, target, target > leaf ? LEAF_MS : WITHER_MS);
    });
    this.radii = this.radii.map((radius, i) => {
      const target = Math.min(targets[i], this.leaves[i]);
      return follow(radius, target, target > radius ? BLOOM_MS : WITHER_MS);
    });
    return isGrowing;
  }

  /** 프레임이 느려도 튀지 않도록 짧게 나누어 계산합니다. */
  private spring(index: number, radius: number, target: number, seconds: number) {
    let value = radius;
    let speed = this.speeds[index];
    for (let left = seconds; left > 0; left -= SPRING_STEP) {
      const step = Math.min(left, SPRING_STEP);
      const force =
        (target - value) * SPRING_SPEED ** 2 - speed * 2 * SPRING_DAMPING * SPRING_SPEED;
      speed += force * step;
      value += speed * step;
    }
    this.speeds[index] = speed;
    return Math.max(1, value);
  }
}

export function getContext(canvas: Canvas) {
  const context = canvas.getContext("2d") as Context | null;
  if (!context) throw new Error("2D 캔버스를 사용할 수 없습니다.");
  context.imageSmoothingQuality = "high";
  return context;
}

/** 성의 밑변 높이. 이름표를 그 아래에 맞출 때도 씁니다. */
export function castleBaseline(memberY: number, castleScale: number) {
  return memberY + 34 * castleScale;
}
