import type { GardenTheme } from "./garden-theme";
import { PetalRenderer } from "./petal-renderer";
import { PuffRenderer } from "./puff-renderer";
import type { Canvas, CreateCanvas, GardenRenderer } from "./renderer";

export function createRenderer(
  theme: GardenTheme,
  canvas: Canvas,
  createCanvas: CreateCanvas,
): GardenRenderer {
  return theme.kind === "puffs"
    ? new PuffRenderer(canvas, createCanvas)
    : new PetalRenderer(canvas, createCanvas);
}
