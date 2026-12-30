"use client";

import { useEffect, useRef } from "react";
import type { GardenMessage } from "./garden.worker";
import { createRenderer } from "./create-renderer";
import type { Point } from "./layout";
import type { Places } from "./push";
import type { GardenRenderer, GardenScene, OnShift } from "./renderer";

type GardenCanvasProps = {
  scene: GardenScene | null;
  shares: number[];
  /** 큰 정원에 밀려난 성과 덤불의 자리. 없으면 장면에서 정한 처음 자리입니다. */
  places?: Places;
  /** 자라는 과정 없이 바로 보여 줍니다. */
  instant?: boolean;
  /** 값이 커질 때마다 숲이 한 번 출렁입니다. */
  pulse?: number;
  label: string;
};

type Painter = {
  setScene: (scene: GardenScene) => void;
  setShares: (shares: number[], instant: boolean, pulse: number, places?: Places) => void;
  dispose: () => void;
};

// 꽃잎 계산이 화면을 막지 않도록 웹 워커에서 그립니다. 지원하지 않는 브라우저에서는 직접 그립니다.
function createPainter(canvas: HTMLCanvasElement, onShift: OnShift): Painter {
  if (typeof Worker === "undefined" || !canvas.transferControlToOffscreen) {
    let renderer: GardenRenderer | null = null;
    return {
      setScene: (scene) => {
        renderer ??= createRenderer(
          scene.theme,
          canvas,
          (width, height) => {
            const layer = document.createElement("canvas");
            layer.width = width;
            layer.height = height;
            return layer;
          },
          onShift,
        );
        renderer.setScene(scene);
      },
      setShares: (...values) => renderer?.setShares(...values),
      dispose: () => renderer?.dispose(),
    };
  }

  const worker = new Worker(new URL("./garden.worker.ts", import.meta.url));
  worker.onmessage = ({ data }: MessageEvent<Point[]>) => onShift(data);
  const send = (message: GardenMessage, transfer: Transferable[] = []) =>
    worker.postMessage(message, transfer);
  const offscreen = canvas.transferControlToOffscreen();
  send({ type: "init", canvas: offscreen }, [offscreen]);
  return {
    setScene: (scene) => send({ type: "scene", scene }),
    setShares: (shares, instant, pulse, places) =>
      send({ type: "shares", shares, instant, pulse, places }),
    dispose: () => worker.terminate(),
  };
}

/**
 * 성이 밀려난 만큼 이름표 같은 것도 옮깁니다. 같은 정원 안에서 data-castle에 성의 순서를 적은 요소가 따라갑니다.
 * 1초에 60번 바뀔 수 있어서 React를 거치지 않습니다.
 */
function moveWithCastles(garden: HTMLElement | null | undefined, shifts: Point[]) {
  garden?.querySelectorAll<HTMLElement>("[data-castle]").forEach((element) => {
    const shift = shifts[Number(element.dataset.castle)];
    if (shift) element.style.translate = `${shift.x}px ${shift.y}px`;
  });
}

export function GardenCanvas({
  scene,
  shares,
  places,
  instant = false,
  pulse = 0,
  label,
}: GardenCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const painterRef = useRef<Painter | null>(null);

  useEffect(() => {
    const followCastles = (shifts: Point[]) =>
      moveWithCastles(hostRef.current?.parentElement, shifts);
    // 워커로 넘긴 캔버스는 다시 쓸 수 없어서, 마운트할 때마다 새로 만듭니다.
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    hostRef.current?.append(canvas);
    painterRef.current = createPainter(canvas, followCastles);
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
    if (scene) painterRef.current?.setShares(shares, instant, pulse, places);
  }, [shares, places, instant, pulse, scene]);

  return <div ref={hostRef} role="img" aria-label={label} className="absolute inset-0" />;
}
