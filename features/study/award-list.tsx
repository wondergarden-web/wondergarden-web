"use client";

import { useState } from "react";
import { MemberMark } from "@/features/garden/member-mark";
import type { Award } from "./member-stats";

/** 부문별 상 카드. 누르면 아래에 어떤 상인지와 멤버 모두의 결과가 펼쳐집니다. */
export function AwardList({ awards }: { awards: Award[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const opened = awards.find(({ id }) => id === openId);

  return (
    <>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(9.75rem,1fr))] gap-3">
        {awards.map(({ id, title, value, winners }) => (
          <li key={id}>
            <button
              type="button"
              aria-expanded={id === openId}
              aria-controls="award-detail"
              onClick={() => setOpenId(id === openId ? null : id)}
              className="flex h-full w-full flex-col rounded-card border-(length:--outline-width) border-outline surface px-4 py-3.5 text-left transition-transform hover:bg-soft active:scale-97 aria-expanded:border-pick aria-expanded:shadow-pick"
            >
              <span className="flex w-full items-start justify-between gap-1 text-small text-muted">
                {title}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className={`mt-0.5 shrink-0 transition-transform ${id === openId ? "rotate-180" : ""}`}
                >
                  <path d="m3 6 5 5 5-5" />
                </svg>
              </span>
              <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[1.25rem] font-bold">
                {winners.map((winner) => (
                  <span key={winner.id} className="flex items-center gap-2">
                    <MemberMark color={winner.color} size={28} />
                    {winner.name}
                  </span>
                ))}
              </span>
              <span className="mt-1 tabular-nums">{value}</span>
            </button>
          </li>
        ))}
      </ul>
      <div id="award-detail" aria-live="polite">
        {opened && (
          <section
            key={opened.id}
            aria-label={opened.title}
            className="card mt-3 grid boing-in gap-x-10 gap-y-4 rounded-card surface p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
          >
            <div>
              <h3 className="text-heading">{opened.title}</h3>
              <p className="mt-2 break-keep">{opened.rule}</p>
            </div>
            <ol>
              {opened.standings.map(({ id, name, color, value, isWinner }) => (
                <li
                  key={id}
                  className="flex min-h-11 items-center gap-2.5 border-line [&:not(:last-child)]:border-b-2"
                >
                  <MemberMark color={color} />
                  <span className="flex-1 font-bold">{name}</span>
                  <span
                    className={`rounded-tag px-2 font-bold tabular-nums ${isWinner ? "bg-highlight text-(--ink)" : ""}`}
                  >
                    {value}
                    {isWinner && <span className="sr-only"> (수상)</span>}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </>
  );
}
