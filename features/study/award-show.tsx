"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CastlePicture } from "@/features/garden/castle-picture";
import { PetalBurst } from "@/features/garden/petal-burst";
import type { Award } from "./member-stats";

/** 이름을 부르기 전에 뜸을 들이는 시간 */
const DRUM_MS = 900;

/** 부문마다 한 명씩 불러 주는 시상식. 순위 화면의 버튼으로 엽니다. */
export function AwardShow({ month, awards }: { month: string; awards: Award[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<number | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const award = step === null ? null : awards[step];
  const isLast = step === awards.length - 1;

  useEffect(() => {
    if (step === null) return;
    setIsRevealed(false);
    const timer = window.setTimeout(() => setIsRevealed(true), DRUM_MS);
    return () => window.clearTimeout(timer);
  }, [step]);

  function open() {
    setStep(0);
    dialogRef.current?.showModal();
  }

  function next() {
    // 기다리지 않고 누르면 바로 발표합니다.
    if (!isRevealed) return setIsRevealed(true);
    if (isLast) return dialogRef.current?.close();
    setStep((step ?? 0) + 1);
  }

  return (
    <>
      <Button onClick={open}>{month} 시상식 보기</Button>
      <dialog
        ref={dialogRef}
        aria-label={`${month} 시상식`}
        onClose={() => setStep(null)}
        className="m-auto w-[min(34rem,calc(100vw-2rem))] overflow-hidden rounded-card border-(length:--outline-width) border-outline surface backdrop:bg-black/60 open:boing-in"
      >
        {award && step !== null && (
          <div className="grid justify-items-center gap-1 px-6 pt-7 pb-6 text-center">
            <p className="text-caption text-muted tabular-nums">
              {step + 1} / {awards.length}
            </p>
            <h2 className="text-title">{award.title}</h2>
            <p className="text-muted">{award.question}</p>
            <div
              aria-live="polite"
              className={`relative mt-4 grid h-64 w-full ${isRevealed ? "content-end" : "content-center"}`}
            >
              {isRevealed ? (
                <div className="grid justify-items-center gap-3">
                  <PetalBurst
                    count={step + 1}
                    color={award.winners[0].color.deep}
                    x={dialogCenter(dialogRef.current)}
                    y={90}
                  />
                  <div className="flex justify-center gap-4">
                    {award.winners.slice(0, 3).map(({ id, name, color }) => (
                      <div key={id} className="grid award-winner justify-items-center">
                        <CastlePicture color={color} width={award.winners.length > 1 ? 96 : 128} />
                        <strong className="mt-1 text-[1.5rem] leading-tight">{name}</strong>
                      </div>
                    ))}
                  </div>
                  <span className="rounded-full bg-highlight px-4 py-1 font-bold text-(--ink) tabular-nums">
                    {award.value}
                  </span>
                </div>
              ) : (
                <p className="award-drum self-center text-[3rem] leading-none font-bold">
                  수상자를 발표합니다
                </p>
              )}
            </div>
            <div className="mt-5 grid w-full grid-cols-[1fr_2fr] gap-3">
              <Button variant="secondary" onClick={() => dialogRef.current?.close()}>
                닫기
              </Button>
              <Button variant="wide" onClick={next}>
                {!isRevealed ? "바로 보기" : isLast ? "마치기" : "다음 상"}
              </Button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function dialogCenter(dialog: HTMLDialogElement | null) {
  return dialog ? dialog.clientWidth / 2 - 24 : 0;
}
