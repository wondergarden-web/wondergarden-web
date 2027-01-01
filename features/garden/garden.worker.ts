import { createRenderer } from "./create-renderer";
import type { Places } from "./push";
import type { GardenRenderer, GardenScene } from "./renderer";

export type GardenMessage =
  | { type: "init"; canvas: OffscreenCanvas }
  | { type: "scene"; scene: GardenScene }
  | { type: "shares"; shares: number[]; instant: boolean; pulse: number; places?: Places };

let canvas: OffscreenCanvas | null = null;
let renderer: GardenRenderer | null = null;

self.onmessage = ({ data }: MessageEvent<GardenMessage>) => {
  if (data.type === "init") {
    canvas = data.canvas;
  } else if (data.type === "scene") {
    if (canvas) {
      renderer ??= createRenderer(
        data.scene.theme,
        canvas,
        (w, h) => new OffscreenCanvas(w, h),
        (shifts) => self.postMessage(shifts),
      );
    }
    renderer?.setScene(data.scene);
  } else {
    renderer?.setShares(data.shares, data.instant, data.pulse, data.places);
  }
};
