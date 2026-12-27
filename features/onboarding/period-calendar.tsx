"use client";

import { useState } from "react";
import { addDays, dayLabel, daysInMonth } from "@/features/study/date";
import { periodStarts } from "@/features/study/period";
import type { StudyPeriod } from "@/types/study";
import { endRangeOf } from "./room-draft";

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

type PeriodCalendarProps = {
  startDate: string;
  periods: StudyPeriod[];
  /** 목표일을 옮길 주기 */
  selected: number;
  onPick: (date: string) => void;
};

/** 주기를 색으로 나누어 보여 주는 달력. 날짜를 누르면 고른 주기의 목표일이 옮겨집니다. */
export function PeriodCalendar({ startDate, periods, selected, onPick }: PeriodCalendarProps) {
  const [month, setMonth] = useState(startDate.slice(0, 7));
  const firstDay = `${month}-01`;
  const blanks = (new Date(firstDay).getUTCDay() + 6) % 7;
  const starts = periodStarts(startDate, periods);
  const endDate = periods[periods.length - 1].endDate;
  const range = endRangeOf(startDate, periods, selected);

  // 이전 달, 다음 달로 옮깁니다.
  function turn(date: string) {
    setMonth(date.slice(0, 7));
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <TurnButton
          label="이전 달"
          path="M15 5l-7 7 7 7"
          disabled={month <= startDate.slice(0, 7)}
          onClick={() => turn(addDays(firstDay, -1))}
        />
        <p aria-live="polite" className="text-heading">
          {month.slice(0, 4)}년 {Number(month.slice(5))}월
        </p>
        <TurnButton
          label="다음 달"
          path="M9 5l7 7-7 7"
          disabled={month >= endDate.slice(0, 7)}
          onClick={() => turn(addDays(firstDay, daysInMonth(firstDay)))}
        />
      </div>
      <div aria-hidden className="mt-2 grid grid-cols-7 text-center text-small text-muted">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-y-1">
        {Array.from({ length: blanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length: daysInMonth(firstDay) }, (_, i) => {
          const date = addDays(firstDay, i);
          const index =
            date < startDate ? -1 : periods.findIndex((period) => date <= period.endDate);
          const isEnd = index >= 0 && periods[index].endDate === date;
          return (
            <button
              key={date}
              type="button"
              disabled={!range || date < range.min || date > range.max}
              onClick={() => onPick(date)}
              aria-label={`${dayLabel(date)}${index >= 0 ? `, ${index + 1}주기${isEnd ? " 목표일" : ""}` : ""}`}
              data-tone={index >= 0 ? index % 2 : undefined}
              data-start={starts[index] === date || undefined}
              data-end={isEnd || undefined}
              className={`period-day ${index < 0 ? "text-muted" : ""}`}
            >
              <span>{i + 1}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

type TurnButtonProps = { label: string; path: string; disabled: boolean; onClick: () => void };

function TurnButton({ label, path, disabled, onClick }: TurnButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full hover:bg-soft disabled:opacity-30"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d={path}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
