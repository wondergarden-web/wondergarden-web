"use client";
import { useEffect, useState } from "react";
import type { CalendarDay, MonthCalendar as Calendar } from "./my-progress";

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

const STATE: Record<CalendarDay["state"], { label: string; className: string }> = {
  done: { label: "인증 완료", className: "stamp bg-done font-bold text-on-done" },
  today: { label: "오늘", className: "stamp bg-highlight font-bold text-(--ink)" },
  missed: { label: "인증 안 함", className: "text-muted" },
  upcoming: { label: "아직", className: "text-muted" },
};

/** 이번 달에 내가 인증한 날을 도장으로 보여 줍니다. */
export function MonthCalendar({ studyId, calendar }: { studyId?: string; calendar: Calendar }) {
  const [remote, setRemote] = useState<Calendar | null>(null);
  useEffect(() => {
    if (!studyId) return;
    const year = new Date().getFullYear();
    fetch(`/api/studies/${studyId}/calendar?year=${year}&month=${calendar.month}`)
      .then((response) => response.json())
      .then((result) => {
        if (!result.success) return;
        setRemote({ month: result.data.month, blanks: calendar.blanks, days: result.data.days.map((item: { date: string; completed: boolean }) => ({ day: Number(item.date.slice(-2)), state: item.completed ? "done" : item.date === new Date().toISOString().slice(0, 10) ? "today" : item.date < new Date().toISOString().slice(0, 10) ? "missed" : "upcoming" })) });
      });
  }, [studyId, calendar.month, calendar.blanks]);
  const displayed = remote ?? calendar;
  return (
    <div>
      <div aria-hidden className="grid grid-cols-7 text-center text-caption text-muted">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <ol className="mt-1 grid grid-cols-7 justify-items-center gap-y-1 text-caption">
        {displayed.days.map(({ day, state }) => (
          <li
            key={day}
            className={`grid size-8 place-items-center sm:size-9 ${STATE[state].className}`}
            style={day === 1 ? { gridColumnStart: calendar.blanks + 1 } : undefined}
          >
            <span className="sr-only">
              {day}일 {STATE[state].label}
            </span>
            <span aria-hidden className="number-center">
              {day}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
