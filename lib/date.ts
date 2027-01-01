/** 한국 시간 기준 오늘 날짜(YYYY-MM-DD). 서버의 시간대와 상관없이 같은 값을 씁니다. */
export function kstToday(): string {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function isDateString(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}
