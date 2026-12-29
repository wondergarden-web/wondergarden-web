"use client";

import { useState } from "react";
import { CheckMark } from "@/components/ui/check-mark";
import type { Design } from "@/features/design/design";
import { GardenHero } from "@/features/garden/garden-hero";

const PROBLEMS = ["미로 탐색", "토마토", "연속합"];

/** 로그인 판이 가리지 않는 정원 쪽의 가운데 */
const PLACE: Record<Design, string> = {
  base: "lg:left-[calc(8vw+33rem)]",
  note: "lg:left-[32rem]",
  bush: "lg:right-[31rem]",
};

/** 첫 화면의 정원. 아래 막대에서 문제를 누르면 "나"의 정원이 그 자리에서 자랍니다. */
export function PlayGarden({ design }: { design: Design }) {
  const [solved, setSolved] = useState<string[]>([]);
  // 껐다가 다시 눌러도 꽃잎이 새로 터지도록 누른 횟수를 따로 셉니다.
  const [cheers, setCheers] = useState(0);

  function toggle(title: string) {
    if (solved.includes(title)) return setSolved(solved.filter((item) => item !== title));
    setSolved([...solved, title]);
    setCheers(cheers + 1);
  }

  return (
    <>
      <GardenHero design={design} play={{ solved: solved.length, cheers }} />
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-3 lg:bottom-8 ${PLACE[design]}`}
      >
        <section
          aria-label="정원 키워 보기"
          className="pointer-events-auto flex items-center gap-x-4 gap-y-1.5 rounded-3xl border-(length:--outline-width) border-outline surface px-3 py-2 shadow-float max-xl:flex-col xl:pl-6"
        >
          <p role="status" className="text-caption font-bold whitespace-nowrap">
            {solved.length === PROBLEMS.length
              ? "오늘 문제 완료! 꽃이 활짝 피었어요"
              : solved.length > 0
                ? "내 정원이 자랐어요"
                : "문제를 눌러 정원을 키워 보세요"}
          </p>
          <ul className="flex gap-2">
            {PROBLEMS.map((title) => {
              const isDone = solved.includes(title);
              return (
                <li key={title}>
                  <button
                    type="button"
                    aria-pressed={isDone}
                    onClick={() => toggle(title)}
                    className="flex min-h-11 items-center gap-1.5 rounded-control border-(length:--outline-width) border-button-line px-2 text-caption font-bold whitespace-nowrap transition-[background-color,transform] duration-100 hover:bg-soft active:scale-90 aria-pressed:bg-soft sm:px-3.5"
                  >
                    <span key={String(isDone)} aria-hidden className={isDone ? "boing" : ""}>
                      <CheckMark isDone={isDone} />
                    </span>
                    {title}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
