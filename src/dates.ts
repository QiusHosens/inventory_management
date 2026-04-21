const pad2 = (n: number) => String(n).padStart(2, "0");

/** 本地日历转 yyyy-mm-dd */
export function toYmdLocal(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/**
 * 将各类日期字符串统一为 yyyy-mm-dd（进销存业务日，无时区时刻）。
 * 兼容历史 ISO 字符串。
 */
export function normalizeTxDate(raw: string): string {
  const s = raw.trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) return toYmdLocal(d);
  return s.slice(0, 10).length === 10 ? s.slice(0, 10) : s;
}

/** Excel / 导入：按东八区日历日从 Date 取 yyyy-mm-dd */
export function toYmdAsiaShanghai(d: Date): string {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return f.format(d);
}

/** y,m,d 为业务日历日（如烟库存表），直接格式化为 yyyy-mm-dd */
export function ymdFromParts(y: number, month: number, day: number): string {
  return `${y}-${pad2(month)}-${pad2(day)}`;
}
