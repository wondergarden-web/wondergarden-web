"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { CalendarDay, Calendar } from "./my-progress";

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

const STATE: Record<CalendarDay["state"], { label: string; className: string }> = {
  done: { label: "인증 완료", className: "stamp bg-done font-bold text-on-done" },
  today: { label: "오늘", className: "stamp bg-highlight font-bold text-(--ink)" },
  missed: { label: "인증 안 함", className: "text-muted hover:underline" },
  upcoming: { label: "아직", className: "text-muted hover:underline" },
};

/** 날마다 공통 문제를 다 풀었는지 보여 줍니다. 날짜를 누르면 그날 문제로 갑니다. */
export function MonthCalendar({
  calendar,
  titleClass = "text-heading",
  action,
}: {
  calendar: Calendar;
  titleClass?: string;
  /** 제목 줄 오른쪽 끝에 놓을 것 */
  action?: ReactNode;
}) {
  const [index, setIndex] = useState(calendar.current);
  const { month, blanks, days } = calendar.months[index] ?? calendar.months[0];

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <div className="-my-1 flex items-center gap-1">
          <h2 aria-live="polite" className={titleClass}>
            {month}월 인증
          </h2>
          {calendar.months.length > 1 && (
            <>
              <MonthButton
                label="이전 달"
                path="M10 3 5 8l5 5"
                disabled={index === 0}
                onClick={() => setIndex(index - 1)}
              />
              <MonthButton
                label="다음 달"
                path="m6 3 5 5-5 5"
                disabled={index === calendar.months.length - 1}
                onClick={() => setIndex(index + 1)}
              />
            </>
          )}
        </div>
        {action}
      </div>
      <div aria-hidden className="grid grid-cols-7 text-center text-caption text-muted">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <ol className="mt-1 grid grid-cols-7 justify-items-center gap-y-1 text-caption">
        {days.map(({ date, day, state }) => (
          <li key={day} style={day === 1 ? { gridColumnStart: blanks + 1 } : undefined}>
            <Link
              href={`/study/problems/today?date=${date}`}
              prefetch={false}
              aria-label={`${month}월 ${day}일 ${STATE[state].label}`}
              className={`grid size-8 place-items-center sm:size-9 ${STATE[state].className}`}
            >
              <span className="number-center">{day}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

type MonthButtonProps = { label: string; path: string; disabled: boolean; onClick: () => void };

function MonthButton({ label, path, disabled, onClick }: MonthButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-full hover:bg-soft disabled:opacity-30"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={path} />
      </svg>
    </button>
  );
}
