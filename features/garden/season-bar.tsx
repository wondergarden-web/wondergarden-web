import type { CSSProperties } from "react";
import type { Season } from "./use-season";

type SeasonBarProps = {
  season: Season;
  month: number;
  today: number;
  /** 막대에 표시할 중간 날짜. 주기가 끝나는 날입니다. */
  marks: number[];
  /** 앞으로의 모습을 셈한 하루 문제 수 */
  dailyGoal: number;
  className?: string;
};

/** 이달 1일부터 마지막 날까지 숲이 번지는 모습을 보는 날짜 막대입니다. 오늘 뒤로는 예상한 모습입니다. */
export function SeasonBar(props: SeasonBarProps) {
  const { season, month, today, marks, dailyGoal, className = "" } = props;
  const { day, lastDay, isPlaying, play, moveTo } = season;
  const date = Math.floor(day);
  const isFuture = date > today;
  const at = (value: number) => ({ "--at": (value - 1) / (lastDay - 1) }) as CSSProperties;

  return (
    <div className={`flex items-center gap-4 py-1.5 pr-5 pl-1.5 ${className}`}>
      <button
        type="button"
        aria-label="번지는 모습 재생하기"
        disabled={isPlaying}
        onClick={play}
        className="season-play grid size-11 shrink-0 place-items-center rounded-button bg-primary text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
      >
        <svg width="1rem" height="1rem" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
          <path d="M4.5 2.5v11l9-5.5z" />
        </svg>
      </button>
      <div className="relative min-w-0 flex-1">
        <input
          type="range"
          className="season-range w-full"
          aria-label={`${month}월 날짜`}
          aria-valuetext={isFuture ? `${date}일 예상` : `${date}일`}
          min={1}
          max={lastDay}
          step={0.1}
          value={day}
          style={at(today)}
          onChange={(event) => moveTo(Number(event.target.value))}
        />
        {marks
          .filter((mark) => mark > 1 && mark < lastDay && Math.abs(mark - today) > 2)
          .map((mark) => (
            <span key={mark} aria-hidden className="season-mark" style={at(mark)}>
              {mark}
            </span>
          ))}
        {today > 1 && today < lastDay && (
          <span aria-hidden className="season-mark font-extrabold" style={at(today)}>
            오늘
          </span>
        )}
      </div>
      <output className="w-[4.5em] shrink-0 text-right font-bold whitespace-nowrap tabular-nums">
        {isFuture ? `${date}일 예상` : `${date}일째`}
      </output>
      {isFuture && (
        <p className="season-hint absolute bottom-full left-1/2 mb-3 flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-full surface px-5 py-1 font-bold shadow-float">
          모두 매일 {dailyGoal}문제씩 풀면 {date}일에 이만큼 번져요
          {!isPlaying && (
            <button
              type="button"
              onClick={() => moveTo(today)}
              className="min-h-11 shrink-0 underline underline-offset-4"
            >
              오늘로
            </button>
          )}
        </p>
      )}
    </div>
  );
}
