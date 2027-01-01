import { CASTLE, drawCastle } from "./castle";
import { FlowerField, type Bloom, type Bush, type Growth } from "./flower-field";
import type { PetalTheme } from "./garden-theme";
import {
  CASTLE_SHARPNESS,
  castleBaseline,
  GardenRenderer,
  getContext,
  type Canvas,
  type Context,
  type GardenScene,
} from "./renderer";

const SEED_RADIUS = 17;
/** 덩어리 그림에서 꽃잎이 자리 밖으로 삐져나오는 여백 */
const PAD = 26;
/** 덩어리의 모습이 이만큼 달라지면 그림을 다시 그립니다. */
const STALE = 0.004;
/** 움직이는 동안 한 장면에서 덩어리를 다시 그리는 데 쓰는 시간(ms). 남은 것은 다음 장면으로 미룹니다. */
const BUDGET_MS = 7;
/** 덩어리 그림의 배율 상한. 그림이 많아서 더 크면 메모리를 많이 씁니다. */
const MOST_RATIO = 1.5;
/** 겹쳐 그리는 차례: 그늘, 중간, 빛(하이라이트와 작은 꽃까지) */
const PARTS = [0, 1, 2];
/** 안쪽의 그늘 꽃잎을 이만큼 키워, 사이로 흰 테두리가 비치지 않게 합니다. */
const FILL = 3;

/** 미리 그려 둔 꽃 덩어리 하나 */
type Tuft = {
  /** 그늘, 중간, 빛을 위에서부터 한 칸씩 나눠 그린 그림 */
  canvas: Canvas;
  width: number;
  height: number;
  left: number;
  top: number;
  blooms: Bloom[];
  owner: number;
  /** 정원의 바깥 가장자리에 있을 때만, 두르는 테두리와 그림자의 모양 */
  outline: Path2D | null;
  shadow: Path2D | null;
};

/** 꽃잎을 한 장씩 쌓아 그립니다. 노트와 산타 디자인에서 씁니다. */
export class PetalRenderer extends GardenRenderer {
  protected override readonly leafFirst = true;
  private field!: FlowerField;
  private theme!: PetalTheme;
  private castles: Canvas[] = [];
  private tufts = new Map<Bush, Tuft>();
  /** 덩어리마다, 마지막으로 그렸을 때의 모습 */
  private states = new Map<Bush, number[] | null>();

  protected prepare(scene: GardenScene) {
    const { width, height, members, castleScale, pixelRatio, theme, isRound } = scene;
    if (theme.kind !== "petals") throw new Error("꽃잎 테마가 필요합니다.");
    this.theme = theme;
    this.tufts.clear();
    this.states.clear();
    this.field = new FlowerField(width, height, members, theme, isRound);
    this.castles = members.map((member) =>
      this.createLayer(
        CASTLE.width,
        CASTLE.height,
        castleScale * pixelRatio * CASTLE_SHARPNESS,
        (context) => {
          context.translate(CASTLE.originX, CASTLE.originY);
          drawCastle(context, member, theme.night);
        },
      ),
    );
  }

  protected reachAt(index: number, x: number, y: number) {
    return this.field.reachAt(index, x, y);
  }

  protected settle() {
    this.field.place(this.groves);
  }

  protected radiusOf(share: number) {
    const { width, height } = this.scene;
    return SEED_RADIUS + 0.98 * Math.sqrt((width * height * share) / Math.PI);
  }

  protected shareOf(radius: number) {
    const { width, height } = this.scene;
    return (Math.max(0, (radius - SEED_RADIUS) / 0.98) ** 2 * Math.PI) / (width * height);
  }

  protected paint(isHurried: boolean) {
    const isBehind = this.refresh(isHurried);
    const { context } = this;
    const { outline } = this.theme;
    const shown = this.field.bushes.flatMap((bush) => {
      const tuft = this.tufts.get(bush);
      return tuft && tuft.blooms.length > 0 ? [{ tuft, move: this.moveOf(bush, tuft) }] : [];
    });

    // 꽃밭 전체를 한 덩어리로 보고 그림자와 테두리를 먼저 깝니다.
    for (const part of ["shadow", "outline"] as const) {
      context.fillStyle = part === "shadow" ? outline.shadow : outline.color;
      for (const { tuft, move } of shown) {
        const path = tuft[part];
        if (!path) continue;
        context.save();
        if (part === "shadow") context.translate(outline.x, outline.y);
        context.translate(move.x, move.y);
        context.scale(move.scale, move.scale);
        context.translate(-move.originX, -move.originY);
        context.fill(path);
        context.restore();
      }
    }
    // 덩어리마다 따로 쌓으면 윤곽선이 생기므로, 모든 덩어리의 그늘부터 차례로 겹칩니다.
    for (const part of PARTS) {
      for (const { tuft, move } of shown) {
        const { canvas, left, top, width, height } = tuft;
        const row = canvas.height / PARTS.length;
        context.drawImage(
          canvas,
          0,
          part * row,
          canvas.width,
          row,
          move.x + (left - move.originX) * move.scale,
          move.y + (top - move.originY) * move.scale,
          width * move.scale,
          height * move.scale,
        );
      }
    }

    // 뒤쪽(위쪽)에 있는 성부터 그리고, 발치는 앞쪽 꽃잎으로 덮습니다.
    for (const i of this.backToFront()) {
      this.paintCastleAt(
        i,
        shown.map(({ tuft }) => tuft),
      );
    }
    return isBehind;
  }

  /** 모습이 달라진 덩어리를 많이 달라진 것부터 다시 그립니다. 다 그리지 못했으면 true입니다. */
  private refresh(isHurried: boolean) {
    const growth: Growth = {
      radii: this.radii,
      leaves: this.leaves,
      cores: this.cores,
      castles: this.spots,
    };
    const stale: { bush: Bush; state: number[] | null; gap: number }[] = [];
    for (const bush of this.field.bushes) {
      const state = this.field.stateOf(bush, growth);
      const gap = gapOf(this.states.get(bush) ?? null, state);
      if (gap > STALE) stale.push({ bush, state, gap });
    }
    stale.sort((a, b) => b.gap - a.gap);
    const start = performance.now();
    for (const { bush, state } of stale) {
      if (isHurried && performance.now() - start > BUDGET_MS) return true;
      this.states.set(bush, state);
      this.drawTuft(bush, state !== null, growth);
    }
    return false;
  }

  private drawTuft(bush: Bush, isNear: boolean, growth: Growth) {
    const { clear } = this.scene;
    const ratio = Math.min(MOST_RATIO, this.scene.pixelRatio);
    const blooms = isNear
      ? this.field
          .blooms(bush, growth)
          .filter(
            (b) =>
              !clear || b.y > clear.bottom + b.order * 16 || b.x > clear.right + (1 - b.order) * 16,
          )
      : [];
    let tuft = this.tufts.get(bush);
    if (!tuft) {
      if (blooms.length === 0) return;
      // 화면의 점에 맞춰 놓아야 흐려지지 않습니다.
      const snap = (value: number) => Math.floor(value * ratio) / ratio;
      const left = snap(bush.left - PAD);
      const top = snap(bush.top - PAD);
      const columns = Math.ceil((bush.right + PAD - left) * ratio);
      const rows = Math.ceil((bush.bottom + PAD - top) * ratio);
      tuft = {
        canvas: this.createCanvas(columns, rows * PARTS.length),
        width: columns / ratio,
        height: rows / ratio,
        left,
        top,
        blooms,
        owner: 0,
        outline: null,
        shadow: null,
      };
      this.tufts.set(bush, tuft);
    }
    tuft.blooms = blooms;
    tuft.owner = nearestTo(bush, growth.radii);

    const context = getContext(tuft.canvas);
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, tuft.canvas.width, tuft.canvas.height);
    for (const part of PARTS) {
      const y = part * tuft.height - tuft.top;
      context.setTransform(ratio, 0, 0, ratio, -tuft.left * ratio, y * ratio);
      for (const bloom of blooms) {
        if (Math.min(2, bloom.tone) !== part) continue;
        paintPetal(context, bloom, bloom.color, part === 0 && bloom.isInner ? FILL : 0);
      }
    }
    for (const bloom of blooms) paintBlossom(context, bloom);

    const isEdge = blooms.some((bloom) => !bloom.isInner);
    tuft.outline = isEdge ? new Path2D() : null;
    tuft.shadow = isEdge ? new Path2D() : null;
    for (const bloom of blooms) {
      if (bloom.tone > 1) continue;
      if (tuft.outline) tracePetal(tuft.outline, bloom, this.theme.outline.width);
      if (tuft.shadow) tracePetal(tuft.shadow, bloom);
    }
  }

  /** 자랄 때 덩어리가 바깥으로 늘어나며 커졌다가 돌아옵니다. */
  private moveOf({ clump }: Bush, { owner }: Tuft) {
    const { x, y } = this.spots[owner];
    const dx = clump.x - x;
    const dy = clump.y - y;
    const bounce = this.bounceAt(owner, Math.hypot(dx, dy), Math.min(1, clump.z)) * 0.7;
    return {
      originX: clump.x,
      originY: clump.y,
      x: clump.x + dx * bounce * 0.05,
      y: clump.y + dy * bounce * 0.05 - bounce * 7,
      scale: 1 + bounce * 0.16,
    };
  }

  private paintCastleAt(index: number, tufts: Tuft[]) {
    const { castleScale } = this.scene;
    const { theme } = this;
    const spot = this.spots[index];
    const scale = this.castleScaleOf(index);
    const baseline = castleBaseline(spot.y, castleScale);

    this.fillRadial(spot.x - 4 * scale, baseline - 66 * scale, 104 * scale, [
      [0, `rgba(${theme.halo},.62)`],
      [0.5, `rgba(${theme.halo},.34)`],
      [1, `rgba(${theme.halo},0)`],
    ]);
    this.drawCastle(this.castles[index], index, spot.x, baseline, CASTLE);
    const reach = 64 * scale;
    for (const { left, top, width, height, blooms } of tufts) {
      if (left > spot.x + reach || left + width < spot.x - reach) continue;
      if (top > baseline + reach || top + height < baseline - reach) continue;
      for (const bloom of blooms) {
        const dx = Math.abs(bloom.x - spot.x - 2) / reach;
        const dy = (bloom.y - baseline) / scale;
        if (dx < 1 && dy > -13 + dx * 7 && dy < 16) paintPetal(this.context, bloom, bloom.color);
      }
    }
  }
}

/** 덩어리의 모습이 얼마나 달라졌는지 */
function gapOf(before: number[] | null, after: number[] | null) {
  if (!before || !after) return before === after ? 0 : 1;
  return after.reduce((most, value, i) => Math.max(most, Math.abs(value - before[i])), 0);
}

/** 이 덩어리를 가장 깊이 품은 정원 */
function nearestTo({ reaches }: Bush, radii: number[]) {
  const inside = reaches.map((reach, i) => 1 - reach / radii[i]);
  return inside.indexOf(Math.max(...inside));
}

function paintBlossom(context: Context, { x, y, bend, order, blossom }: Bloom) {
  if (!blossom) return;
  const radius = 3.1 + order * 14;
  const dot = (dx: number, dy: number, r: number) => {
    context.moveTo(x + dx + r, y + dy);
    context.arc(x + dx, y + dy, r, 0, Math.PI * 2);
  };
  context.fillStyle = blossom;
  context.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = bend * 9 + (i * Math.PI * 2) / 5;
    dot(Math.cos(angle) * radius, Math.sin(angle) * radius, radius);
  }
  context.fill();
  context.fillStyle = "#ffd257";
  context.beginPath();
  dot(0, 0, radius * 0.62);
  context.fill();
}

function paintPetal(context: Context, petal: Bloom, color: string, grow = 0) {
  context.fillStyle = color;
  context.beginPath();
  tracePetal(context, petal, grow);
  context.fill();
}

/** grow만큼 사방으로 키운 꽃잎 모양을 경로에 더합니다. */
function tracePetal(path: Context | Path2D, petal: Bloom, grow = 0) {
  const { x, y, cos, sin } = petal;
  const l = petal.length + grow * 2.4;
  const w = petal.width + grow * 1.5;
  const bend = petal.bend * w * 2;
  const px = (u: number, v: number) => x + u * cos - v * sin;
  const py = (u: number, v: number) => y + u * sin + v * cos;
  const startX = px(-l * 0.5, 0);
  const startY = py(-l * 0.5, 0);

  path.moveTo(startX, startY);
  path.bezierCurveTo(
    px(-l * 0.22, bend - w),
    py(-l * 0.22, bend - w),
    px(l * 0.36, bend - w * 1.05),
    py(l * 0.36, bend - w * 1.05),
    px(l * 0.5, bend * 0.4),
    py(l * 0.5, bend * 0.4),
  );
  path.bezierCurveTo(
    px(l * 0.3, bend + w * 0.95),
    py(l * 0.3, bend + w * 0.95),
    px(-l * 0.2, bend + w * 0.8),
    py(-l * 0.2, bend + w * 0.8),
    startX,
    startY,
  );
}
