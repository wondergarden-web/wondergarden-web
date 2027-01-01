import { drawFlagCastle, FLAG_CASTLE } from "./flag-castle";
import { createPuffShape, drawMeadow, drawPuff, drawWoods, type PuffShape } from "./meadow-art";
import type { Rgb } from "./color";
import { PuffField, type Puff } from "./puff-field";
import { createRandom } from "./random";
import {
  CASTLE_SHARPNESS,
  castleBaseline,
  GardenRenderer,
  type Canvas,
  type Context,
  type GardenScene,
} from "./renderer";

const SHAPE_COUNT = 14;
// 덤불은 위아래로 납작하게 퍼집니다.
const FLATNESS = 1.22;
/** 덤불 그림의 여백까지 담는 크기(반지름의 배수) */
const SPRITE_REACH = 1.15;
/** 색이 이만큼 넘게 달라졌을 때만 덤불 그림을 새로 그립니다. */
const COLOR_GAP = 14;

type Sprite = { canvas: Canvas; color: Rgb; deep: Rgb };

const colorGap = (a: Rgb, b: Rgb) =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);

/** 몽글몽글한 덤불을 쌓아 숲 지도를 그립니다. 기본 디자인에서 씁니다. */
export class PuffRenderer extends GardenRenderer {
  private field!: PuffField;
  private shapes: PuffShape[] = [];
  private castles: Canvas[] = [];
  private meadow!: Canvas;
  private unit = 40;
  private sprites = new Map<number, Sprite>();

  protected prepare(scene: GardenScene) {
    const { width, height, members, castleScale, pixelRatio, isRound } = scene;
    // 첫 화면은 화면이 커져도 디자인처럼 덤불이 큼직하게 보이도록 함께 키웁니다.
    const largest = isRound ? 110 : 66;
    this.unit = Math.min(largest, Math.max(26, Math.sqrt(width * height) / 17));
    this.sprites.clear();
    this.field = new PuffField(width, height, members, this.unit, SHAPE_COUNT, isRound);
    if (this.shapes.length === 0) {
      const random = createRandom(3);
      this.shapes = Array.from({ length: SHAPE_COUNT }, () => createPuffShape(random));
    }
    this.meadow = this.createLayer(width, height, pixelRatio, (context) => {
      drawMeadow(context, scene);
      drawWoods(context, scene);
    });
    const castleLayer = (draw: (context: Context) => void) =>
      this.createLayer(
        FLAG_CASTLE.width,
        FLAG_CASTLE.height,
        castleScale * pixelRatio * CASTLE_SHARPNESS,
        draw,
      );
    this.castles = members.map((member) => {
      const castle = castleLayer((c) => {
        c.translate(FLAG_CASTLE.originX, FLAG_CASTLE.originY);
        drawFlagCastle(c, member);
      });
      // 덤불과 나뉘어 보이도록 둘레에 흰빛을 두릅니다.
      return castleLayer((c) => {
        c.shadowColor = "#fffdf7";
        c.shadowBlur = 9 * castleScale * pixelRatio * CASTLE_SHARPNESS;
        c.drawImage(castle, 0, 0, FLAG_CASTLE.width, FLAG_CASTLE.height);
        c.drawImage(castle, 0, 0, FLAG_CASTLE.width, FLAG_CASTLE.height);
      });
    });
  }

  protected reachAt(index: number, x: number, y: number) {
    return this.field.reachAt(index, x, y);
  }

  protected settle() {
    this.field.place(this.groves);
  }

  // 0%여도 성 둘레에 작은 덤불 한 무리가 있습니다.
  protected radiusOf(share: number) {
    const { width, height } = this.scene;
    const seed = this.unit * 2.1;
    return Math.sqrt(seed ** 2 + (width * height * share * FLATNESS) / Math.PI);
  }

  protected shareOf(radius: number) {
    const { width, height } = this.scene;
    const seed = this.unit * 2.1;
    return (Math.max(0, radius ** 2 - seed ** 2) * Math.PI) / (width * height * FLATNESS);
  }

  /** 덤불은 그리는 데 오래 걸려서, 한 번 그린 그림을 크기만 바꿔 다시 씁니다. */
  private spriteOf(puff: Puff): Canvas {
    const saved = this.sprites.get(puff.id);
    if (
      saved &&
      colorGap(saved.color, puff.color) < COLOR_GAP &&
      colorGap(saved.deep, puff.deep) < COLOR_GAP
    ) {
      return saved.canvas;
    }
    const reach = puff.fullRadius * SPRITE_REACH;
    const canvas = this.createLayer(reach * 2, reach * 2, this.scene.pixelRatio, (context) =>
      drawPuff(context, this.shapes[puff.shape], {
        ...puff,
        x: reach,
        y: reach,
        radius: puff.fullRadius,
      }),
    );
    this.sprites.set(puff.id, { canvas, color: puff.color, deep: puff.deep });
    return canvas;
  }

  protected paint() {
    const { context } = this;
    const { width, height, castleScale } = this.scene;
    context.drawImage(this.meadow, 0, 0, width, height);
    const puffs = this.field.puffs(this.radii, this.cores, this.spots);
    for (const puff of puffs) {
      const bounce = this.bounceAt(puff.owner, puff.distance, (puff.id * 0.618034) % 1);
      const { x, y } = this.spots[puff.owner];
      // 부풀 때 바깥으로 밀리면서 살짝 떠오릅니다.
      const reach = puff.radius * (1 + bounce * 0.32) * SPRITE_REACH;
      context.drawImage(
        this.spriteOf(puff),
        puff.x + (puff.x - x) * bounce * 0.05 - reach,
        puff.y + (puff.y - y) * bounce * 0.05 - bounce * this.unit * 0.3 - reach,
        reach * 2,
        reach * 2,
      );
    }

    for (const i of this.backToFront()) {
      const { x, y } = this.spots[i];
      const scale = this.castleScaleOf(i);
      const baseline = castleBaseline(y, castleScale);
      this.fillRadial(x, baseline - 56 * scale, 104 * scale, [
        [0, "rgba(255,250,232,.62)"],
        [0.55, "rgba(255,250,232,.3)"],
        [1, "rgba(255,250,232,0)"],
      ]);
      this.drawCastle(this.castles[i], i, x, baseline, FLAG_CASTLE);
    }
    return false;
  }
}
