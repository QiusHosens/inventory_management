import { normalizeTxDate } from "./dates";
import type { InventoryState, Transaction } from "./types";

/** 从磁盘读取后丢弃旧版多余字段（编号/分类/图片等） */
export function normalizeInventoryState(raw: unknown): InventoryState {
  const o = raw as Partial<InventoryState>;
  const products = Array.isArray(o.products)
    ? o.products.map((p: unknown) => {
        const x = p as Record<string, unknown>;
        return {
          id: String(x.id ?? ""),
          name: String(x.name ?? ""),
          retailPrice: Number(x.retailPrice ?? 0),
          unitCost: Number(x.unitCost ?? 0),
          stock: Number(x.stock ?? 0),
        };
      })
    : [];
  const rawTx = Array.isArray(o.transactions) ? o.transactions : [];
  const transactions: Transaction[] = rawTx.map((t: unknown) => {
    const x = t as Record<string, unknown>;
    return {
      id: String(x.id ?? ""),
      productId: String(x.productId ?? ""),
      kind: x.kind === "outbound" ? "outbound" : "inbound",
      date: normalizeTxDate(String(x.date ?? "")),
      quantity: Number(x.quantity ?? 0),
      unitPrice: Number(x.unitPrice ?? 0),
      totalAmount: Number(x.totalAmount ?? 0),
      remarks: String(x.remarks ?? ""),
    };
  });
  return { products, transactions };
}
