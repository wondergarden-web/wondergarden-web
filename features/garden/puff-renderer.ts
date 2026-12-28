import { drawFlagCastle, FLAG_CASTLE } from "./flag-castle";
import { createPuffShape, drawMeadow, drawPuff, drawWoods, type PuffShape } from "./meadow-art";
import { PuffField } from "./puff-field";
import { createRandom } from "./random";
import {
  castleBaseline,
  GardenRenderer,
  type Canvas,
  type Context,
  type GardenScene,
} from "./renderer";

const SHAPE_COUNT = 14;
// 덤불은 위아래로 납작하게 퍼집니다.
const FLATNESS = 1.22;

/** 몽글몽글한 덤불을 쌓아 숲 지도를 그립니다. 기본 디자인에서 씁니다. */
export class PuffRenderer extends GardenRenderer {
  private field!: PuffField;
  private shapes: PuffShape[] = [];
  private castles: Canvas[] = [];
  private meadow!: Canvas;
  private woods!: Canvas;
  private unit = 40;

  protected prepare(scene: GardenScene) {
    const { width, height, members, castleScale, pixelRatio } = scene;
    this.unit = Math.min(66, Math.max(26, Math.sqrt(width * height) / 17));
    this.field = new PuffField(width, height, members, this.unit, SHAPE_COUNT);
    if (this.shapes.length === 0) {
      const random = createRandom(3);
      this.shapes = Array.from({ length: SHAPE_COUNT }, () => createPuffShape(random));
    }
    this.meadow = this.createLayer(width, height, pixelRatio, (context) => {
      drawMeadow(context, scene);
      drawWoods(context, scene, "back");
    });
    this.woods = this.createLayer(width, height, pixelRatio, (context) =>
      drawWoods(context, scene, "front"),
    );
    const castleLayer = (draw: (context: Context) => void) =>
      this.createLayer(FLAG_CASTLE.width, FLAG_CASTLE.height, castleScale * pixelRatio, draw);
    this.castles = members.map((member) => {
      const castle = castleLayer((c) => {
        c.translate(FLAG_CASTLE.originX, FLAG_CASTLE.originY);
        drawFlagCastle(c, member);
      });
      // 덤불과 나뉘어 보이도록 둘레에 흰빛을 두릅니다.
      return castleLayer((c) => {
        c.shadowColor = "#fffdf7";
        c.shadowBlur = 9 * castleScale * pixelRatio;
        c.drawImage(castle, 0, 0, FLAG_CASTLE.width, FLAG_CASTLE.height);
        c.drawImage(castle, 0, 0, FLAG_CASTLE.width, FLAG_CASTLE.height);
      });
    });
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

  protected paint() {
    const { context } = this;
    const { width, height, members, castleScale } = this.scene;
    context.drawImage(this.meadow, 0, 0, width, height);
    const puffs = this.field.puffs(this.radii);
    for (const puff of puffs) drawPuff(context, this.shapes[puff.shape], puff);

    for (const i of this.backToFront()) {
      const { x, y } = members[i];
      const scale = this.castleScaleOf(i);
      const baseline = castleBaseline(y, castleScale);
      this.fillRadial(x, baseline - 56 * scale, 104 * scale, [
        [0, "rgba(255,250,232,.62)"],
        [0.55, "rgba(255,250,232,.3)"],
        [1, "rgba(255,250,232,0)"],
      ]);
      context.drawImage(
        this.castles[i],
        x - FLAG_CASTLE.originX * scale,
        baseline - FLAG_CASTLE.originY * scale,
        FLAG_CASTLE.width * scale,
        FLAG_CASTLE.height * scale,
      );
    }
    context.drawImage(this.woods, 0, 0, width, height);
  }
}
