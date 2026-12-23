"use client";

import { useEffect, useRef } from "react";
import type { GardenMessage } from "./garden.worker";
import { createRenderer } from "./create-renderer";
import type { GardenRenderer, GardenScene } from "./renderer";

type GardenCanvasProps = {
  scene: GardenScene | null;
  shares: number[];
  /** 자라는 과정 없이 바로 보여 줍니다. */
  instant?: boolean;
  label: string;
};

type Painter = {
  setScene: (scene: GardenScene) => void;
  setShares: (shares: number[], instant: boolean) => void;
  dispose: () => void;
};

// 꽃잎 계산이 화면을 막지 않도록 웹 워커에서 그립니다. 지원하지 않는 브라우저에서는 직접 그립니다.
function createPainter(canvas: HTMLCanvasElement): Painter {
  if (typeof Worker === "undefined" || !canvas.transferControlToOffscreen) {
    let renderer: GardenRenderer | null = null;
    return {
      setScene: (scene) => {
        renderer ??= createRenderer(scene.theme, canvas, (width, height) => {
          const layer = document.createElement("canvas");
          layer.width = width;
          layer.height = height;
          return layer;
        });
        renderer.setScene(scene);
      },
      setShares: (shares, instant) => renderer?.setShares(shares, instant),
      dispose: () => renderer?.dispose(),
    };
  }

  const worker = new Worker(new URL("./garden.worker.ts", import.meta.url));
  const send = (message: GardenMessage, transfer: Transferable[] = []) =>
    worker.postMessage(message, transfer);
  const offscreen = canvas.transferControlToOffscreen();
  send({ type: "init", canvas: offscreen }, [offscreen]);
  return {
    setScene: (scene) => send({ type: "scene", scene }),
    setShares: (shares, instant) => send({ type: "shares", shares, instant }),
    dispose: () => worker.terminate(),
  };
}

export function GardenCanvas({ scene, shares, instant = false, label }: GardenCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const painterRef = useRef<Painter | null>(null);

  useEffect(() => {
    // 워커로 넘긴 캔버스는 다시 쓸 수 없어서, 마운트할 때마다 새로 만듭니다.
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    hostRef.current?.append(canvas);
    painterRef.current = createPainter(canvas);
    return () => {
      painterRef.current?.dispose();
      painterRef.current = null;
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    if (scene) painterRef.current?.setScene(scene);
  }, [scene]);

  useEffect(() => {
    // 장면이 준비된 뒤에 보낸 점유율만 그려지므로 scene이 생길 때도 다시 보냅니다.
    if (scene) painterRef.current?.setShares(shares, instant);
  }, [shares, instant, scene]);

  return <div ref={hostRef} role="img" aria-label={label} className="absolute inset-0" />;
}
