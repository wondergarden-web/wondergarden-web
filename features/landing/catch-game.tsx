"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { BASKET } from "@/features/garden/basket";
import { clamp } from "@/features/garden/color";
import { type GameStage, ME } from "@/features/garden/garden-hero";
import { Lollipop } from "./lollipop";
import { Medal, type Tier, tierName } from "./medal";
import { PixelArrow } from "./pixel-arrow";

/** 바구니가 자리를 잡을 때까지 기다리는 시간 */
const READY_MS = 1000;
const BEAT_MS = 950;
const FALL_MS = 2600;
// 아래 길이는 배율이 1일 때의 px입니다.
const SPEED = 720;
/** 내 바구니가 처음 자리에서 위로 올라갈 수 있는 거리 */
const CLIMB = 190;
/** 문제와 바구니의 가운데가 이만큼 안쪽이면 받은 것입니다. */
const CATCH_WIDTH = 66;
/** 막대사탕을 이만큼 당기면 가장 빨리 움직입니다. */
const PULL = 44;
const TILT = 25;

/** 떨어지는 문제: [이름, 줄(-1: 왼쪽, 0: 가운데, 1: 오른쪽), 순서(박자), 난이도] */
const PROBLEMS: [title: string, lane: -1 | 0 | 1, beat: number, tier: Tier][] = [
  ["미로 탐색", 0, 0, "silver"],
  ["토마토", -1, 1, "gold"],
  ["연속합", 1, 2, "silver"],
  ["숨바꼭질", -1, 3, "silver"],
  ["단어 정렬", 1, 3, "bronze"],
  ["계단 오르기", 0, 4, "silver"],
  ["동전", 1, 5, "bronze"],
  ["설탕 배달", -1, 6, "silver"],
  ["스택", 1, 7, "bronze"],
  ["카드 합체", -1, 7, "gold"],
  ["이진 탐색", 0, 8, "silver"],
  ["최단 경로", -1, 9, "gold"],
  ["벽 부수기", 1, 10, "gold"],
  ["피보나치", 0, 11, "bronze"],
  ["나무 자르기", -1, 12, "silver"],
  ["평범한 배낭", 1, 12, "gold"],
];
/** 줄마다 그 아래에 있는 바구니의 주인 */
const RIVAL_OF: Record<number, number> = { [-1]: 0, 1: 1 };
const LAST_BEAT = Math.max(...PROBLEMS.map(([, , beat]) => beat));

const ARROWS = [
  { key: "ArrowUp", turn: "up", x: 0, y: -1, cell: "col-start-2 row-start-1" },
  { key: "ArrowLeft", turn: "left", x: -1, y: 0, cell: "col-start-1 row-start-2" },
  { key: "ArrowRight", turn: "right", x: 1, y: 0, cell: "col-start-3 row-start-2" },
  { key: "ArrowDown", turn: "down", x: 0, y: 1, cell: "col-start-2 row-start-3" },
] as const;

type CatchGameProps = {
  stage: GameStage;
  /** 문제를 받은 정원의 순서와 문제의 난이도를 알려 줍니다. 받은 정원은 나일 수도, 경쟁자일 수도 있습니다. */
  onCatch: (index: number, tier: Tier) => void;
  onEnd: () => void;
};

/**
 * 세 줄로 떨어지는 문제를 바구니로 받는 짧은 게임. 방향키, 막대사탕 조이스틱, 화살표 버튼으로 움직입니다.
 * 바구니 셋이 한 줄에 있고, 내가 받지 못한 왼쪽과 오른쪽 줄의 문제는 경쟁자가 받습니다.
 */
export function CatchGame({ stage, onCatch, onEnd }: CatchGameProps) {
  const notes = useRef<(HTMLSpanElement | null)[]>([]);
  const arrows = useRef<(HTMLSpanElement | null)[]>([]);
  const stick = useRef<SVGGElement>(null);
  // 게임이 도는 동안 바뀌는 값은 ref로 읽어서 처음부터 다시 시작하지 않게 합니다.
  const latest = useRef({ stage, onCatch, onEnd });
  /** 누르고 있는 방향 */
  const held = useRef(new Set<string>());
  /** 막대사탕을 당긴 정도(각각 -1~1). 잡고 있지 않으면 null입니다. */
  const pull = useRef<{ x: number; y: number } | null>(null);
  const grabbed = useRef({ x: 0, y: 0 });
  const [notice, setNotice] = useState<{ text: string; count: number; x: number; y: number }>();

  useEffect(() => {
    latest.current = { stage, onCatch, onEnd };
  });

  useEffect(() => {
    const start = performance.now();
    const { release } = latest.current.stage;
    const keys = held.current;
    const done = new Set<number>();
    let before = start;
    let dx = 0;
    let dy = 0;
    let frame = 0;

    function finish(index: number, text: string, x: number, y: number) {
      done.add(index);
      const note = notes.current[index];
      if (note) note.style.visibility = "hidden";
      setNotice({ text, count: done.size, x, y });
    }

    function tick() {
      const time = performance.now();
      const now = time - start;
      const seconds = Math.min(0.05, (time - before) / 1000);
      before = time;
      const { stage, onCatch, onEnd } = latest.current;
      const { homes, scale } = stage;
      const rimHeight = (BASKET.height - BASKET.rim) * scale;

      const axis = (minus: string, plus: string) =>
        Number(keys.has(plus)) - Number(keys.has(minus));
      const push = pull.current ?? {
        x: axis("ArrowLeft", "ArrowRight"),
        y: axis("ArrowUp", "ArrowDown"),
      };
      if (stick.current) {
        stick.current.style.transform = `rotate(${push.x * TILT}deg)`;
        stick.current.style.setProperty("--pull", String(push.y));
        // 놓으면 통통 튕기며 제자리로 돌아옵니다.
        stick.current.style.setProperty("--snap", pull.current ? "0ms" : "380ms");
      }
      // 어떤 방법으로 움직이든 그 방향의 화살표가 함께 눌립니다.
      ARROWS.forEach(({ x, y }, i) =>
        arrows.current[i]?.toggleAttribute("data-pressed", push.x * x + push.y * y > 0.25),
      );
      const from = homes[0].x - homes[ME].x;
      const to = homes[1].x - homes[ME].x;
      const myRimBefore = homes[ME].y + dy - rimHeight;
      if (now > READY_MS) {
        dx = clamp(dx + push.x * SPEED * scale * seconds, from, to);
        dy = clamp(dy + push.y * SPEED * scale * seconds, -CLIMB * scale, 0);
        stage.move(ME, dx, dy);
      }
      const me = { x: homes[ME].x + dx, rim: homes[ME].y + dy - rimHeight };

      // 화면 위 바깥(-50px)에서 내 바구니의 처음 자리까지 FALL_MS 동안 떨어지는 빠르기
      const speed = (homes[ME].y - rimHeight + 50) / FALL_MS;
      PROBLEMS.forEach(([, lane, beat, tier], i) => {
        const note = notes.current[i];
        const age = now - READY_MS - beat * BEAT_MS;
        if (!note || done.has(i) || age < 0) return;
        const x = homes[lane === 0 ? ME : RIVAL_OF[lane]].x;
        const y = age * speed - 50;
        const step = seconds * 1000 * speed;

        // 문제나 바구니가 이번에 움직이며 서로 지나쳤으면 만난 것입니다.
        const isMet =
          y >= Math.min(me.rim, myRimBefore) &&
          y - step <= Math.max(me.rim, myRimBefore) + 10 * scale;
        if (isMet && Math.abs(x - me.x) <= CATCH_WIDTH * scale) {
          finish(i, `${tierName(tier)} 풀었어요!`, me.x, me.rim);
          stage.bounce(ME);
          return onCatch(ME, tier);
        }
        const rival = RIVAL_OF[lane];
        if (lane !== 0 && y >= homes[rival].y - rimHeight) {
          finish(i, "뺏겼어요", x, homes[rival].y - rimHeight);
          stage.bounce(rival);
          return onCatch(rival, tier);
        }
        const below = y - (homes[ME].y - rimHeight);
        if (lane === 0 && below > 70 * scale) return finish(i, "놓쳤어요", x, y);

        note.style.visibility = "visible";
        note.style.opacity = String(lane === 0 ? clamp(1 - below / (70 * scale)) : 1);
        const sway = Math.sin(now / 280 + i * 2) * 5;
        note.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${sway}deg)`;
      });

      if (now > READY_MS + LAST_BEAT * BEAT_MS + FALL_MS + 1700) return onEnd();
      frame = requestAnimationFrame(tick);
    }

    function onKey(event: KeyboardEvent) {
      if (!ARROWS.some(({ key }) => key === event.key)) return;
      event.preventDefault();
      if (event.type === "keydown") keys.add(event.key);
      else keys.delete(event.key);
    }
    const letGo = () => keys.clear();

    frame = requestAnimationFrame(tick);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    window.addEventListener("blur", letGo);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", letGo);
      keys.clear();
      release();
    };
  }, []);

  function grab(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    grabbed.current = { x: event.clientX, y: event.clientY };
    pull.current = { x: 0, y: 0 };
  }
  function drag(event: PointerEvent<HTMLDivElement>) {
    if (!pull.current) return;
    pull.current = {
      x: clamp((event.clientX - grabbed.current.x) / PULL, -1, 1),
      y: clamp((event.clientY - grabbed.current.y) / PULL, -1, 1),
    };
  }
  function letGo() {
    pull.current = null;
  }

  const { homes, floor, scale, colors } = stage;
  return (
    <div data-playing className="pointer-events-none absolute inset-0 select-none">
      {PROBLEMS.map(([title, , , tier], i) => (
        <span
          key={title}
          ref={(element) => {
            notes.current[i] = element;
          }}
          aria-hidden
          className="invisible absolute top-0 left-0"
        >
          <span
            className="flex h-10 items-center gap-1.5 rounded-full border-(length:--outline-width) border-outline surface pr-4 pl-2.5 font-bold whitespace-nowrap shadow-float"
            style={{ zoom: scale }}
          >
            <Medal tier={tier} />
            {title}
          </span>
        </span>
      ))}
      {notice && (
        <span
          aria-hidden
          className="absolute -translate-1/2"
          style={{ left: notice.x, top: notice.y - 30 * scale }}
        >
          <b
            key={notice.count}
            className="block catch-judge text-[1.5rem] whitespace-nowrap halo-text"
            style={{ zoom: scale }}
          >
            {notice.text}
          </b>
        </span>
      )}
      <div
        className="pointer-events-auto absolute w-max -translate-x-1/2 -translate-y-full"
        style={{ left: homes[ME].x, top: floor }}
      >
        <div
          className="flex boing-in items-center gap-2 control-pad py-2 pr-4 pl-1"
          style={{ zoom: scale }}
        >
          <div
            className="cursor-grab touch-none px-6 active:cursor-grabbing"
            onPointerDown={grab}
            onPointerMove={drag}
            onPointerUp={letGo}
            onPointerCancel={letGo}
          >
            {/* 사탕이 조종판 위로 조금 튀어나오게 올립니다. */}
            <div className="-my-4 -translate-y-6">
              <Lollipop ref={stick} color={colors[ME]} />
            </div>
          </div>
          {/* 키보드로는 방향키를 바로 쓸 수 있어서, 화살표 버튼은 누르는 용도로만 둡니다. */}
          <div aria-hidden className="grid grid-cols-3">
            {ARROWS.map(({ key, turn, cell }, i) => (
              <span
                key={key}
                ref={(element) => {
                  arrows.current[i] = element;
                }}
                className={`arrow-key ${cell}`}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  held.current.add(key);
                }}
                onPointerUp={() => held.current.delete(key)}
                onPointerCancel={() => held.current.delete(key)}
              >
                <PixelArrow turn={turn} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
