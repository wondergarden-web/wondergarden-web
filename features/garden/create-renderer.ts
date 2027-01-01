import type { GardenTheme } from "./garden-theme";
import { PetalRenderer } from "./petal-renderer";
import { PuffRenderer } from "./puff-renderer";
import type { Canvas, CreateCanvas, GardenRenderer, OnShift } from "./renderer";

export function createRenderer(
  theme: GardenTheme,
  canvas: Canvas,
  createCanvas: CreateCanvas,
  onShift?: OnShift,
): GardenRenderer {
  return theme.kind === "puffs"
    ? new PuffRenderer(canvas, createCanvas, onShift)
    : new PetalRenderer(canvas, createCanvas, onShift);
}
