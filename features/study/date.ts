const DAY_MS = 24 * 60 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 한국 시간 기준 날짜(YYYY-MM-DD) */
export function toKstDate(value: string | Date): string {
  return new Date(new Date(value).getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);
}

/** 그 주의 월요일부터 일요일까지 */
export function weekOf(date: string): string[] {
  const weekday = (new Date(date).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => addDays(date, i - weekday));
}

export function daysInMonth(date: string): number {
  const [year, month] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** 두 날짜 사이의 날 수. 같은 날이면 0입니다. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

/** 월, 화, 수 */
export function weekdayOf(date: string): string {
  return "일월화수목금토"[new Date(date).getUTCDay()];
}

/** 1월 7일 */
export function dayLabel(date: string): string {
  return `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`;
}

/** 문제를 푼 날. 푼 날을 따로 적지 않았으면 기록한 날입니다. */
export function solvedOn(record: { recordedAt: string; solvedDate?: string }): string {
  return record.solvedDate ?? toKstDate(record.recordedAt);
}
