import { useState } from "react";
import { CheckMark } from "@/components/ui/check-mark";
import { dayLabel, weekdayOf } from "./date";
import { PageTurner } from "./paged-list";

const PAGE = 7;

type DayStripProps = {
  /** 이번 주기, 2주기 */
  title?: string;
  dates: string[];
  today: string;
  selected: string;
  /** 그날의 문제 수와 내가 푼 문제 수 */
  countOf: (date: string) => { total: number; done: number };
  onSelect: (date: string) => void;
};

/** 이번 주기의 날짜를 한 주씩 보여 줍니다. 날짜를 누르면 그날 문제가 나옵니다. */
export function DayStrip({ title, dates, today, selected, countOf, onSelect }: DayStripProps) {
  const count = Math.ceil(dates.length / PAGE);
  const [page, setPage] = useState(() => Math.max(0, Math.floor(dates.indexOf(selected) / PAGE)));
  const shown = dates.slice(page * PAGE, (page + 1) * PAGE);

  return (
    <section aria-label="날짜 고르기" className="min-w-0">
      <div className="mb-2 flex min-h-10 items-center justify-between gap-3">
        <h2 className="font-bold">
          <span className="max-sm:hidden">{title} </span>
          {dayLabel(dates[0])} ~ {dayLabel(dates[dates.length - 1])}
        </h2>
        {count > 1 && <PageTurner label="날짜" page={page} count={count} onTurn={setPage} />}
      </div>
      <ul className="grid grid-cols-[repeat(7,minmax(2.75rem,1fr))] gap-1.5 overflow-x-auto pb-1 sm:gap-2.5">
        {shown.map((date) => (
          <li key={date}>
            <DayButton
              date={date}
              isToday={date === today}
              isSelected={date === selected}
              onClick={() => onSelect(date)}
              {...countOf(date)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

type DayButtonProps = {
  date: string;
  isToday: boolean;
  isSelected: boolean;
  total: number;
  done?: number;
  onClick: () => void;
};

/** 요일, 날짜, 문제 수를 적은 칸. done이 없으면 문제 수만 적습니다. */
export function DayButton({ date, isToday, isSelected, total, done, onClick }: DayButtonProps) {
  const isAllDone = done !== undefined && total > 0 && done === total;
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      aria-label={`${dayLabel(date)} ${done === undefined ? `${total}문제` : `${total}문제 중 ${done}문제 기록`}`}
      onClick={onClick}
      className={`grid h-24 w-full content-center justify-items-center rounded-control border-(length:--outline-width) transition-colors ${isSelected ? "border-primary bg-primary text-on-primary" : "border-outline surface hover:bg-soft"}`}
    >
      <span className="text-small">{isToday ? "오늘" : weekdayOf(date)}</span>
      <strong className="text-[1.375rem] leading-tight tabular-nums">
        {Number(date.slice(8))}
      </strong>
      <span className="grid h-6 place-items-center text-small tabular-nums">
        {isAllDone ? (
          <CheckMark isDone />
        ) : done === undefined ? (
          `${total}개`
        ) : total === 0 ? (
          "없음"
        ) : (
          `${done}/${total}`
        )}
      </span>
    </button>
  );
}
