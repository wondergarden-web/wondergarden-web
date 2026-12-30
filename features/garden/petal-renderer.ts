import { CASTLE, drawCastle } from "./castle";
import { FlowerField, type Bloom } from "./flower-field";
import type { PetalTheme } from "./garden-theme";
import { castleBaseline, GardenRenderer, type Canvas, type GardenScene } from "./renderer";

const SEED_RADIUS = 17;

/** 꽃잎을 한 장씩 쌓아 그립니다. 노트와 산타 디자인에서 씁니다. */
export class PetalRenderer extends GardenRenderer {
  private field!: FlowerField;
  private theme!: PetalTheme;
  private castles: Canvas[] = [];

  protected prepare({ width, height, members, castleScale, pixelRatio, theme }: GardenScene) {
    if (theme.kind !== "petals") throw new Error("꽃잎 테마가 필요합니다.");
    this.theme = theme;
    this.field = new FlowerField(width, height, members, theme);
    this.castles = members.map((member) =>
      this.createLayer(CASTLE.width, CASTLE.height, castleScale * pixelRatio, (context) => {
        context.translate(CASTLE.originX, CASTLE.originY);
        drawCastle(context, member, theme.night);
      }),
    );
  }

  protected radiusOf(share: number) {
    const { width, height } = this.scene;
    return SEED_RADIUS + 0.98 * Math.sqrt((width * height * share) / Math.PI);
  }

  protected shareOf(radius: number) {
    const { width, height } = this.scene;
    return (Math.max(0, (radius - SEED_RADIUS) / 0.98) ** 2 * Math.PI) / (width * height);
  }

  protected paint() {
    const { clear } = this.scene;

    const blooms = this.field
      .blooms(this.radii)
      .map((bloom) => this.shake(bloom))
      .filter(
        (b) =>
          !clear || b.y > clear.bottom + b.order * 16 || b.x > clear.right + (1 - b.order) * 16,
      );
    this.paintOutline(blooms);
    for (const bloom of blooms) this.paintPetal(bloom);
    for (const bloom of blooms) this.paintBlossom(bloom);

    // 뒤쪽(위쪽)에 있는 성부터 그리고, 발치는 앞쪽 꽃잎으로 덮습니다.
    for (const i of this.backToFront()) this.paintCastleAt(i, blooms);
  }

  /** 부풀 때 꽃잎이 바깥으로 밀리면서 커집니다. */
  private shake(bloom: Bloom): Bloom {
    const { x, y } = this.scene.members[bloom.owner];
    const dx = bloom.x - x;
    const dy = bloom.y - y;
    const bounce = this.bounceAt(bloom.owner, Math.hypot(dx, dy));
    if (bounce === 0) return bloom;
    return {
      ...bloom,
      x: bloom.x + dx * bounce * 0.07,
      y: bloom.y + dy * bounce * 0.07 - bounce * 9,
      length: bloom.length * (1 + bounce * 0.3),
      width: bloom.width * (1 + bounce * 0.3),
    };
  }

  private paintCastleAt(index: number, blooms: Bloom[]) {
    const { members, castleScale } = this.scene;
    const { theme } = this;
    const member = members[index];
    const scale = this.castleScaleOf(index);
    const baseline = castleBaseline(member.y, castleScale);

    this.fillRadial(member.x - 4 * scale, baseline - 66 * scale, 104 * scale, [
      [0, `rgba(${theme.halo},.62)`],
      [0.5, `rgba(${theme.halo},.34)`],
      [1, `rgba(${theme.halo},0)`],
    ]);
    this.drawCastle(this.castles[index], index, member.x, baseline, CASTLE);
    for (const bloom of blooms) {
      const dx = Math.abs(bloom.x - member.x - 2) / (64 * scale);
      const dy = (bloom.y - baseline) / scale;
      if (dx < 1 && dy > -13 + dx * 7 && dy < 16) this.paintPetal(bloom);
    }
  }

  // 꽃밭 전체를 한 덩어리로 보고 그림자와 테두리를 먼저 깝니다.
  private paintOutline(blooms: Bloom[]) {
    const { context } = this;
    const { outline } = this.theme;
    const base = blooms.filter((bloom) => bloom.isBase);

    context.save();
    context.translate(outline.x, outline.y);
    context.fillStyle = outline.shadow;
    context.beginPath();
    for (const bloom of base) this.tracePetal(bloom);
    context.fill();
    context.restore();

    context.fillStyle = outline.color;
    context.beginPath();
    for (const bloom of base) this.tracePetal(bloom, outline.width);
    context.fill();
  }

  private paintBlossom({ x, y, bend, order, blossom }: Bloom) {
    if (!blossom) return;
    const { context } = this;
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

  private paintPetal(petal: Bloom) {
    this.context.fillStyle = petal.color;
    this.context.beginPath();
    this.tracePetal(petal);
    this.context.fill();
  }

  // grow만큼 사방으로 키운 꽃잎 모양을 지금 경로에 더합니다.
  private tracePetal(petal: Bloom, grow = 0) {
    const { context } = this;
    const { x, y, cos, sin } = petal;
    const l = petal.length + grow * 2.4;
    const w = petal.width + grow * 1.5;
    const bend = petal.bend * w * 2;
    const px = (u: number, v: number) => x + u * cos - v * sin;
    const py = (u: number, v: number) => y + u * sin + v * cos;
    const startX = px(-l * 0.5, 0);
    const startY = py(-l * 0.5, 0);

    context.moveTo(startX, startY);
    context.bezierCurveTo(
      px(-l * 0.22, bend - w),
      py(-l * 0.22, bend - w),
      px(l * 0.36, bend - w * 1.05),
      py(l * 0.36, bend - w * 1.05),
      px(l * 0.5, bend * 0.4),
      py(l * 0.5, bend * 0.4),
    );
    context.bezierCurveTo(
      px(l * 0.3, bend + w * 0.95),
      py(l * 0.3, bend + w * 0.95),
      px(-l * 0.2, bend + w * 0.8),
      py(-l * 0.2, bend + w * 0.8),
      startX,
      startY,
    );
  }
}
