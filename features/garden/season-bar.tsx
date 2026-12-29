import type { CSSProperties } from "react";
import type { Season } from "./use-season";

/** 숫자가 손잡이나 "오늘" 글자와 겹치지 않게 두는 간격(일) */
const NEAR_TODAY = 2;
const NEAR_HANDLE = 1;

type SeasonBarProps = {
  season: Season;
  month: number;
  today: number;
  /** 이번 달의 날 수 */
  dayCount: number;
  /** 막대에 표시할 중간 날짜. 주기가 끝나는 날입니다. */
  marks: number[];
  className?: string;
};

/** 1일부터 오늘까지 다시 보는 날짜 막대입니다. 오늘 뒤의 날은 빈칸으로 보여 줍니다. */
export function SeasonBar({
  season,
  month,
  today,
  dayCount,
  marks,
  className = "",
}: SeasonBarProps) {
  const { day, beat, isPlaying, play, moveTo } = season;
  const at = (date: number) => (date - 1) / (dayCount - 1);
  const points = [
    ...marks
      .filter((mark) => mark > 1 && mark < today - NEAR_TODAY)
      .map((mark) => ({ date: mark, label: String(mark) })),
    { date: today, label: "오늘" },
  ];
  // 큰 점이 없는 날에는 작고 연한 점을 찍어 하루하루를 보여 줍니다.
  const plainDays = Array.from({ length: dayCount }, (_, i) => i + 1).filter(
    (date) => !points.some((point) => point.date === date),
  );

  return (
    <div
      className={`flex items-center gap-4 py-1.5 pr-5 pl-1.5 ${className}`}
      // 주기에 도착할 때마다 값이 번갈아 바뀌어 손잡이가 한 번씩 튕깁니다.
      data-beat={beat > 0 ? beat % 2 : undefined}
    >
      <button
        type="button"
        aria-label="1일부터 다시 보기"
        disabled={isPlaying || today === 1}
        onClick={play}
        className="season-play grid size-11 shrink-0 place-items-center rounded-button bg-primary text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
          <path d="M4.5 2.5v11l9-5.5z" />
        </svg>
      </button>
      <div className="relative min-w-0 flex-1" style={{ "--at": at(day) } as CSSProperties}>
        <input
          type="range"
          className="season-range w-full"
          aria-label={`${month}월 날짜`}
          aria-valuetext={`${day}일`}
          min={1}
          max={dayCount}
          step={1}
          value={day}
          disabled={today === 1}
          onChange={(event) => moveTo(Number(event.target.value))}
        />
        {plainDays.map((date) => (
          <span
            key={date}
            aria-hidden
            className="season-mark season-day"
            data-covered={date === day || undefined}
            data-near={Math.abs(date - day) <= 2 || undefined}
            style={{ "--at": at(date) } as CSSProperties}
          />
        ))}
        {points.map(({ date, label }) => (
          <span
            key={date}
            aria-hidden
            className="season-mark"
            data-covered={Math.abs(date - day) <= NEAR_HANDLE || undefined}
            style={{ "--at": at(date) } as CSSProperties}
          >
            {label}
          </span>
        ))}
      </div>
      <output className="w-[3.5em] shrink-0 text-right font-bold tabular-nums">
        <span key={beat} className={`inline-block ${beat > 0 ? "boing" : ""}`}>
          {day}일째
        </span>
      </output>
    </div>
  );
}
