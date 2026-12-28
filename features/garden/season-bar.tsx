import type { CSSProperties } from "react";
import type { Season } from "./use-season";

type SeasonBarProps = {
  season: Season;
  month: number;
  today: number;
  /** 막대에 표시할 중간 날짜. 주기가 끝나는 날입니다. */
  marks: number[];
  className?: string;
};

/** 1일부터 오늘까지 다시 보는 날짜 막대입니다. */
export function SeasonBar({ season, month, today, marks, className = "" }: SeasonBarProps) {
  const { day, isPlaying, play, moveTo } = season;
  const date = Math.floor(day);

  return (
    <div className={`flex items-center gap-4 py-1.5 pr-5 pl-1.5 ${className}`}>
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
      <div className="relative min-w-0 flex-1">
        <input
          type="range"
          className="season-range w-full"
          aria-label={`${month}월 날짜`}
          aria-valuetext={`${date}일`}
          min={1}
          max={Math.max(2, today)}
          step={0.1}
          value={day}
          disabled={today === 1}
          onChange={(event) => moveTo(Number(event.target.value))}
        />
        {marks
          .filter((mark) => mark > 1 && mark < today)
          .map((mark) => (
            <span
              key={mark}
              aria-hidden
              className="season-mark"
              style={{ "--at": (mark - 1) / (today - 1) } as CSSProperties}
            >
              {mark}
            </span>
          ))}
      </div>
      <output className="w-[3.5em] shrink-0 text-right font-bold tabular-nums">{date}일째</output>
    </div>
  );
}
