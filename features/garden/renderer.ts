import { Bounce } from "./bounce";
import { clamp } from "./color";
import type { GardenMember } from "./flower-field";
import type { GardenTheme } from "./garden-theme";

export type Canvas = HTMLCanvasElement | OffscreenCanvas;
export type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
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
  /** 움직임을 줄이도록 설정한 사람에게는 출렁이지 않고 자랍니다. */
  isCalm: boolean;
};

// 성은 점유율 1%까지 가장 작고, 20%에서 가장 큽니다.
const CASTLE_MIN = 0.72;
const CASTLE_FROM = 0.01;
const CASTLE_FULL = 0.2;

/** 평소에 숲이 번지는 빠르기(ms). 작을수록 빨리 따라갑니다. */
const GROW_MS = 110;
// 출렁이는 동안에는 숲의 넓이도 용수철처럼 목표를 살짝 넘었다가 돌아옵니다.
const SPRING_SPEED = Math.PI * 2 * 3;
const SPRING_DAMPING = 0.5;
const SPRING_STEP = 1 / 120;
/** 자란 숲과, 옆에서 덩달아 흔들리는 숲의 세기 */
const GROW_POWER = 1;
const NEIGHBOR_POWER = 0.35;
const GROWN_SHARE = 0.0005;

/**
 * 꽃밭이 자라는 움직임을 맡습니다. 그리는 방법은 디자인마다 다른 하위 클래스가 정합니다.
 * 웹 워커와 일반 화면 양쪽에서 쓸 수 있습니다.
 */
export abstract class GardenRenderer {
  protected readonly context: Context;
  protected scene!: GardenScene;
  protected radii: number[] = [];
  private speeds: number[] = [];
  private bounces: Bounce[] = [];
  protected now = 0;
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
  ) {
    this.context = getContext(canvas);
  }

  /** 화면 크기나 멤버가 바뀌었을 때 한 번만 준비할 것들 */
  protected abstract prepare(scene: GardenScene): void;
  protected abstract paint(): void;
  protected abstract radiusOf(share: number): number;
  protected abstract shareOf(radius: number): number;

  setScene(scene: GardenScene) {
    const isSameCrowd = this.isReady && this.scene.members.length === scene.members.length;
    // 화면 크기만 바뀌었다면 다시 피우지 않고 지금 넓이를 그대로 옮깁니다.
    const grown = isSameCrowd ? this.radii.map((r) => this.shareOf(r)) : scene.members.map(() => 0);
    this.scene = scene;
    this.canvas.width = Math.round(scene.width * scene.pixelRatio);
    this.canvas.height = Math.round(scene.height * scene.pixelRatio);
    this.prepare(scene);
    this.isReady = true;
    this.radii = grown.map((share) => this.radiusOf(share));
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
  setShares(shares: number[], instant: boolean, pulse: number) {
    const isPulsed = pulse !== this.pulse;
    this.pulse = pulse;
    this.shares = shares;
    if (instant && this.isReady) {
      this.radii = this.targets();
      this.speeds = shares.map(() => 0);
      this.repaint();
      return;
    }
    if (isPulsed && pulse > 0) this.kick();
    this.start();
  }

  /** 넓어진 숲은 크게, 나머지는 덩달아 작게 출렁입니다. */
  private kick() {
    if (!this.isReady || this.scene.isCalm) return;
    const changes = this.shares.map((share, i) => share - (this.pulsedShares[i] ?? 0));
    this.pulsedShares = this.shares;
    // 자란 숲 없이 흔들기만 할 때는 모두 크게 흔듭니다.
    const isAnyGrown = changes.some((change) => change >= GROWN_SHARE);
    const now = performance.now();
    this.bounces.forEach((bounce, i) =>
      bounce.kick(now, !isAnyGrown || changes[i] >= GROWN_SHARE ? GROW_POWER : NEIGHBOR_POWER),
    );
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.isReady = false;
  }

  /** 이 멤버의 숲에서 성으로부터 distance만큼 떨어진 곳이 지금 부푼 정도 */
  protected bounceAt(index: number, distance = 0) {
    return this.scene.isCalm ? 0 : (this.bounces[index]?.at(this.now, distance) ?? 0);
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
      .sort((a, b) => members[a].y - members[b].y);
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

  private targets(): number[] {
    return this.scene.members.map((_, i) => this.radiusOf(this.shares[i] ?? 0));
  }

  private repaint() {
    const { width, height, pixelRatio } = this.scene;
    this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    this.context.clearRect(0, 0, width, height);
    this.paint();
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
    let moving = this.bounces.map((bounce) => bounce.isMoving(time, reach)).some(Boolean);
    const targets = this.targets();
    this.radii = this.radii.map((radius, i) => {
      const gap = targets[i] - radius;
      if (Math.abs(gap) < 0.4 && Math.abs(this.speeds[i]) < 4) {
        this.speeds[i] = 0;
        return targets[i];
      }
      moving = true;
      if (!isCalm && this.bounces[i].isMoving(time, 0)) {
        return this.spring(i, radius, targets[i], elapsed / 1000);
      }
      this.speeds[i] = 0;
      return radius + gap * (1 - Math.exp(-elapsed / GROW_MS));
    });
    this.repaint();
    if (moving) this.frame = requestAnimationFrame(this.tick);
  };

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

function getContext(canvas: Canvas) {
  const context = canvas.getContext("2d") as Context | null;
  if (!context) throw new Error("2D 캔버스를 사용할 수 없습니다.");
  return context;
}

/** 성의 밑변 높이. 이름표를 그 아래에 맞출 때도 씁니다. */
export function castleBaseline(memberY: number, castleScale: number) {
  return memberY + 34 * castleScale;
}
