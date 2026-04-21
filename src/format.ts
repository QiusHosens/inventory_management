export function formatCny(n: number): string {
  return `￥${n.toLocaleString("zh-CN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCny2(n: number): string {
  return `￥${n.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** @deprecated 使用 formatCny */
export const formatUsd = formatCny;
/** @deprecated 使用 formatCny2 */
export const formatUsd2 = formatCny2;

export function formatTrendPct(p: number | null): string {
  if (p == null) return "—";
  const sign = p > 0 ? "+" : "";
  return `${sign}${p.toFixed(0)}%`;
}
