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
};

// 성은 점유율 1%까지 가장 작고, 20%에서 가장 큽니다.
const CASTLE_MIN = 0.72;
const CASTLE_FROM = 0.01;
const CASTLE_FULL = 0.2;

/**
 * 꽃밭이 자라는 움직임을 맡습니다. 그리는 방법은 디자인마다 다른 하위 클래스가 정합니다.
 * 웹 워커와 일반 화면 양쪽에서 쓸 수 있습니다.
 */
export abstract class GardenRenderer {
  protected readonly context: Context;
  protected scene!: GardenScene;
  protected radii: number[] = [];
  private shares: number[] = [];
  private isReady = false;
  private frame = 0;
  private lastTime = 0;
  /** 다음 장면은 자라는 과정 없이 바로 그립니다. */
  private isInstant = false;
  /** 한 장을 그리는 데 걸린 시간. 오래 걸리면 그만큼 쉬어 다른 일을 막지 않습니다. */
  private cost = 0;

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
    this.start();
  }

  /** 멤버별 점유율(0~1)을 바꿉니다. instant면 자라는 과정 없이 바로 보여 줍니다. */
  setShares(shares: number[], instant: boolean) {
    this.shares = shares;
    this.isInstant = instant;
    this.start();
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.isReady = false;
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
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (time: number) => {
    this.frame = 0;
    if (!this.isReady) return;
    if (time - this.lastTime < this.cost * 1.5) {
      this.frame = requestAnimationFrame(this.tick);
      return;
    }
    const elapsed = clamp(time - this.lastTime, 0, 80);
    this.lastTime = time;

    let moving = false;
    const targets = this.targets();
    this.radii = this.radii.map((radius, i) => {
      const gap = targets[i] - radius;
      if (this.isInstant || Math.abs(gap) < 0.4) return targets[i];
      moving = true;
      return radius + gap * (1 - Math.exp(-elapsed / 200));
    });
    const startedAt = performance.now();
    this.repaint();
    this.cost = performance.now() - startedAt;
    if (moving) this.frame = requestAnimationFrame(this.tick);
  };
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
