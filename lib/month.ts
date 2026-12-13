// 日本時間で「今日」「今月」を扱う
export function todayJst(now = new Date()): { month: string; day: number; daysInMonth: number } {
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const y = jst.getUTCFullYear();
  const m = jst.getUTCMonth() + 1;
  return {
    month: `${y}-${String(m).padStart(2, "0")}`,
    day: jst.getUTCDate(),
    daysInMonth: new Date(Date.UTC(y, m, 0)).getUTCDate(),
  };
}

export function shiftMonth(month: string, diff: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + diff, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function isMonth(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function yen(n: number): string {
  return `${n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("ja-JP")}円`;
}
