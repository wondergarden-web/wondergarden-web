"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import type { Design } from "@/features/design/design";
import { GardenHero, growGarden, heroColor, ME, rankGardens } from "@/features/garden/garden-hero";
import { CatchGame } from "./catch-game";
import { Fanfare } from "./fanfare";
import type { Tier } from "./medal";
import { PLAY_SLOT_ID } from "./play-slot";

const START = [0, 0, 0];
const NAMES = ["하트", "클로버", "나"];
/** 물뿌리개가 날아와 물을 주기 시작할 때까지의 시간. 그 뒤에 정원이 자랍니다. */
const WATER_MS = 380;

/** 게임에서 문제 하나를 받을 때 자라는 만큼. 어려울수록 많이 자랍니다. 성을 한 번 누르면 자라는 넓이가 1입니다. */
const GAME_GROWTH: Record<Tier, number> = { bronze: 0.5, silver: 0.9, gold: 1.6 };

/** 로그인 판이 가리지 않는 정원 쪽의 가운데 */
const PLACE: Record<Design, string> = {
  base: "lg:left-[calc(8vw+33rem)]",
  note: "lg:left-[32rem]",
  bush: "lg:right-[31rem]",
};

const addAt = (index: number, amount: number) => (values: number[]) =>
  values.map((value, i) => (i === index ? value + amount : value));

type Game = "idle" | "playing" | "done";

/** 첫 화면의 정원. 성을 눌러 키우거나, 떨어지는 문제를 받는 게임으로 경쟁자와 겨룹니다. */
export function PlayGarden({ design }: { design: Design }) {
  const [steps, setSteps] = useState(START);
  const [last, setLast] = useState(ME);
  const [pours, setPours] = useState(START);
  const [cheers, setCheers] = useState(START);
  const timers = useRef<number[]>([]);
  const [game, setGame] = useState<Game>("idle");
  const [solved, setSolved] = useState(0);
  /** 1등을 축하하는 동안 그 정원의 순서 */
  const [winner, setWinner] = useState<number | null>(null);
  const isPlaying = game === "playing";

  const [slot, setSlot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setSlot(document.getElementById(PLAY_SLOT_ID));
    return stopWater;
  }, []);

  function stopWater() {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }

  function grow(index: number, amount = 1) {
    setSteps((prev) => growGarden(design, prev, index, amount));
    setCheers(addAt(index, 1));
    setLast(index);
  }

  function shrink(index: number) {
    setSteps((prev) => growGarden(design, prev, index, -1));
  }

  function startGame() {
    stopWater();
    setWinner(null);
    setSteps(START);
    setSolved(0);
    setPours(START);
    setCheers(START);
    setGame("playing");
  }

  // 물뿌리개를 먼저 보내고, 물이 닿을 때 자라게 합니다. 내가 놓친 문제는 경쟁자가 받아서 경쟁자의 정원이 자랍니다.
  function solve(index: number, tier: Tier) {
    if (index === ME) setSolved((count) => count + 1);
    setPours(addAt(index, 1));
    timers.current.push(window.setTimeout(() => grow(index, GAME_GROWTH[tier]), WATER_MS));
  }

  function endGame() {
    setGame("done");
    setWinner(ranking[0]);
  }

  const ranking = rankGardens(design, steps);
  const message = {
    idle: cheers.every((count) => count === 0)
      ? "+를 눌러 정원을 키워 보세요"
      : last === ME
        ? "한 뼘 더 넓어졌어요!"
        : `${NAMES[last]}도 한 뼘 넓어졌어요`,
    playing: "문제를 바구니로 받으세요",
    done: `${ranking.indexOf(ME) + 1}등이에요! ${solved}문제를 풀었어요`,
  }[game];

  const bar = (
    <div
      className={`flex min-h-12 items-center justify-between gap-3 rounded-3xl border-(length:--outline-width) border-button-line surface py-1.5 pr-2.5 pl-7 shadow-float ${isPlaying ? "" : "w-full sm:w-3/4 sm:min-w-max"}`}
    >
      <p
        role="status"
        className="text-caption font-bold text-balance break-keep sm:whitespace-nowrap"
      >
        {/* 폰에서는 로그인 판이 성을 가려서 게임만 안내합니다. */}
        {game === "idle" && cheers.every((count) => count === 0) ? (
          <>
            <span className="lg:hidden">게임으로 정원을 키워 보세요</span>
            <span className="max-lg:hidden">{message}</span>
          </>
        ) : (
          message
        )}
      </p>
      {isPlaying ? (
        <b className="tabular-nums">{solved}개</b>
      ) : (
        <Button
          className="mb-1 px-4! pt-1.5! pb-0.5! text-caption whitespace-nowrap"
          onClick={startGame}
        >
          {game === "done" ? "다시 하기" : "문제 풀기 게임"}
        </Button>
      )}
    </div>
  );

  return (
    <>
      <GardenHero
        design={design}
        play={{
          steps,
          pours,
          cheers,
          names: NAMES,
          isLocked: isPlaying,
          onGrow: grow,
          onShrink: shrink,
          game: isPlaying
            ? (stage) => <CatchGame stage={stage} onCatch={solve} onEnd={endGame} />
            : undefined,
        }}
      />
      {winner !== null && (
        <Fanfare
          color={heroColor(design, winner)}
          title={winner === ME ? "내가 1등이에요!" : `${NAMES[winner]}가 1등이에요!`}
          text={winner === ME ? "내 정원이 가장 넓어요" : "다시 도전해서 앞질러 보세요"}
          onEnd={() => setWinner(null)}
        />
      )}
      {/* 평소에는 로그인 판 밑에, 게임을 하는 동안에는 정원 위쪽에 둡니다. */}
      {isPlaying ? (
        <div
          className={`pointer-events-none absolute inset-x-0 top-3 flex justify-center px-3 max-lg:pr-20 lg:top-6 ${PLACE[design]}`}
        >
          {bar}
        </div>
      ) : (
        slot && createPortal(bar, slot)
      )}
    </>
  );
}
