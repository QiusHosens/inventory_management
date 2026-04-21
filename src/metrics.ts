import { normalizeTxDate, toYmdLocal } from "./dates";
import type { Product, Transaction } from "./types";

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
}

function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

/** 业务日 yyyy-mm-dd 落在 [start, endExclusive) 的左闭右开区间（按字符串比较） */
function inYmdRange(txDate: string, start: Date, endExclusive: Date): boolean {
  const d = normalizeTxDate(txDate);
  const a = toYmdLocal(start);
  const b = toYmdLocal(endExclusive);
  return d >= a && d < b;
}

function sumQty(transactions: Transaction[]): number {
  return transactions.reduce((s, t) => s + t.quantity, 0);
}

function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

export interface ProductMetrics {
  inboundThisMonth: number;
  inboundLastMonth: number;
  inboundTrendPct: number | null;
  salesThisMonth: number;
  salesLastMonth: number;
  salesTrendPct: number | null;
  grossProfitThisMonth: number;
  stock: number;
}

export function computeProductMetrics(
  product: Product,
  transactions: Transaction[],
  now: Date = new Date(),
): ProductMetrics {
  const thisMonthStart = startOfMonth(now);
  const lastMonthStart = addMonths(thisMonthStart, -1);
  const nextMonthStart = addMonths(thisMonthStart, 1);

  const forProduct = transactions.filter((t) => t.productId === product.id);
  const inboundThis = forProduct.filter(
    (t) => t.kind === "inbound" && inYmdRange(t.date, thisMonthStart, nextMonthStart),
  );
  const inboundLast = forProduct.filter(
    (t) => t.kind === "inbound" && inYmdRange(t.date, lastMonthStart, thisMonthStart),
  );
  const salesThis = forProduct.filter(
    (t) => t.kind === "outbound" && inYmdRange(t.date, thisMonthStart, nextMonthStart),
  );
  const salesLast = forProduct.filter(
    (t) => t.kind === "outbound" && inYmdRange(t.date, lastMonthStart, thisMonthStart),
  );

  const inboundThisMonth = sumQty(inboundThis);
  const inboundLastMonth = sumQty(inboundLast);
  const salesThisMonth = sumQty(salesThis);
  const salesLastMonth = sumQty(salesLast);

  const grossProfitThisMonth = salesThis.reduce(
    (s, t) => s + (t.unitPrice - product.unitCost) * t.quantity,
    0,
  );

  return {
    inboundThisMonth,
    inboundLastMonth,
    inboundTrendPct: pctChange(inboundThisMonth, inboundLastMonth),
    salesThisMonth,
    salesLastMonth,
    salesTrendPct: pctChange(salesThisMonth, salesLastMonth),
    grossProfitThisMonth,
    stock: product.stock,
  };
}

export function formatDisplayDate(ymd: string): string {
  return normalizeTxDate(ymd);
}
