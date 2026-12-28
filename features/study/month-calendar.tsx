"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { CalendarDay, MonthCalendar as Calendar } from "./my-progress";
const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];
const STATE: Record<CalendarDay["state"], { label: string; className: string }> = { done: { label: "인증 완료", className: "stamp bg-done font-bold text-on-done" }, today: { label: "오늘", className: "stamp bg-highlight font-bold text-(--ink)" }, missed: { label: "인증 안 함", className: "text-muted" }, upcoming: { label: "아직", className: "text-muted" } };
function monthBlanks(year: number, month: number) { return (new Date(year, month - 1, 1).getDay() + 6) % 7; }
export function MonthCalendar({ studyId, calendar }: { studyId?: string; calendar: Calendar }) {
  const router = useRouter();
  const now = new Date(); const [year, setYear] = useState(now.getFullYear()); const [month, setMonth] = useState(calendar.month); const [remote, setRemote] = useState<Calendar | null>(null);
  useEffect(() => { if (!studyId) return; fetch(`/api/studies/${studyId}/calendar?year=${year}&month=${month}`).then((response) => response.json()).then((result) => { if (!result.success) return; const today = new Date().toISOString().slice(0, 10); setRemote({ month, blanks: monthBlanks(year, month), days: result.data.days.map((item: { date: string; completed: boolean }) => ({ day: Number(item.date.slice(-2)), state: item.completed ? "done" : item.date === today ? "today" : item.date < today ? "missed" : "upcoming" })) }); }); }, [studyId, year, month]);
  function move(offset: number) { const date = new Date(year, month - 1 + offset, 1); setYear(date.getFullYear()); setMonth(date.getMonth() + 1); setRemote(null); }
  const displayed = remote ?? calendar;
  return <div><div className="mb-2 flex items-center justify-between"><button type="button" onClick={() => move(-1)} aria-label="이전 달" className="px-2 text-heading">‹</button><strong>{year}년 {month}월</strong><button type="button" onClick={() => move(1)} aria-label="다음 달" className="px-2 text-heading">›</button></div><div aria-hidden className="grid grid-cols-7 text-center text-caption text-muted">{WEEKDAYS.map((weekday) => <span key={weekday}>{weekday}</span>)}</div><ol className="mt-1 grid grid-cols-7 justify-items-center gap-y-1 text-caption">{displayed.days.map(({ day, state }) => { const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`; return <li key={day} onClick={() => studyId && router.push(`/study/problems/today?date=${date}`)} className={`grid size-8 place-items-center sm:size-9 ${STATE[state].className} ${studyId ? "cursor-pointer" : ""}`} style={day === 1 ? { gridColumnStart: displayed.blanks + 1 } : undefined}><span className="sr-only">{day}일 {STATE[state].label}</span><span aria-hidden className="number-center">{day}</span></li>; })}</ol></div>;
}
