import * as XLSX from "xlsx";
import { toYmdAsiaShanghai, ymdFromParts } from "../dates";
import { t } from "../i18n";
import type { TransactionKind } from "../types";

/** 与「烟库存表」模板列一致（0-based，对应 Excel A–R） */
const COL_NAME = 0;
const COL_UNIT_COST = 1;
const COL_INBOUND_END = 7;
const COL_SALES_START = 8;
const COL_SALES_END = 13;
const COL_STOCK = 15;

export type SmokingImportMovement = {
  kind: TransactionKind;
  /** yyyy-mm-dd，按东八区业务日解析 */
  dateYmd: string;
  quantity: number;
  unitPrice: number;
  remarks: string;
};

export type SmokingImportRow = {
  name: string;
  unitCost: number;
  retailPrice: number;
  stock: number;
  movements: SmokingImportMovement[];
};

function padRow(r: unknown[], minLen: number): unknown[] {
  const out = [...r];
  while (out.length < minLen) out.push(null);
  return out;
}

/** 单元格值 → yyyy-mm-dd（东八区日历日） */
function cellToYmd(v: unknown): string | null {
  if (v == null || v === "") return null;
  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    return toYmdAsiaShanghai(v);
  }
  if (typeof v === "number" && Number.isFinite(v)) {
    const p = XLSX.SSF.parse_date_code(v);
    if (p && p.y != null && p.m != null && p.d != null) {
      return ymdFromParts(p.y, p.m, p.d);
    }
  }
  const s = String(v).trim();
  const m = s.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})/);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (Number.isFinite(y) && Number.isFinite(mo) && Number.isFinite(d)) {
      return ymdFromParts(y, mo, d);
    }
  }
  return null;
}

function toQty(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).trim());
  if (!Number.isFinite(n)) return null;
  const q = Math.floor(Math.abs(n));
  return q > 0 ? q : null;
}

function toMoney(v: unknown): number {
  if (v == null || v === "") return 0;
  if (typeof v === "number" && Number.isFinite(v)) return v;
  const n = Number(String(v).trim().replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function looksLikeTemplateHeader(row: unknown[]): boolean {
  const a = row[COL_NAME];
  const b = row[COL_UNIT_COST];
  if (typeof a !== "string" || typeof b !== "string") return false;
  const left = a.toLowerCase();
  const right = b.toLowerCase();
  return (
    (a.includes("商品名称") && b.includes("进价")) ||
    (left.includes("product") && (right.includes("unit cost") || right.includes("cost")))
  );
}

/**
 * 解析「烟库存表」类 xlsx：第 1 行为表头，第 2 行为进货/销售列日期，自第 3 行起为数据。
 * 日期按东八区（Asia/Shanghai）业务日解析为 yyyy-mm-dd。
 */
export function parseSmokingInventoryXlsx(buffer: ArrayBuffer): SmokingImportRow[] {
  const wb = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) throw new Error(t("excelNoSheet"));

  const ws = wb.Sheets[sheetName];
  const raw = XLSX.utils.sheet_to_json(ws, {
    header: 1,
    defval: null,
    raw: true,
  }) as unknown[][];

  if (raw.length < 3) throw new Error(t("excelRowsNotEnough"));

  const header = padRow(raw[0] ?? [], COL_STOCK + 2);
  if (!looksLikeTemplateHeader(header)) {
    throw new Error(t("excelInvalidTemplate"));
  }

  const dateRow = padRow(raw[1] ?? [], COL_STOCK + 2);
  const out: SmokingImportRow[] = [];

  for (let ri = 2; ri < raw.length; ri++) {
    const row = padRow(raw[ri] ?? [], COL_STOCK + 2);
    const nameRaw = row[COL_NAME];
    if (nameRaw == null || String(nameRaw).trim() === "") continue;
    const name = String(nameRaw).trim();
    const unitCost = toMoney(row[COL_UNIT_COST]);
    const retailPrice = unitCost;

    const movements: SmokingImportMovement[] = [];
    let inboundSum = 0;
    let outboundSum = 0;

    for (let c = 2; c <= COL_INBOUND_END; c++) {
      const dateYmd = cellToYmd(dateRow[c]);
      const qty = toQty(row[c]);
      if (dateYmd && qty != null) {
        inboundSum += qty;
        movements.push({
          kind: "inbound",
          dateYmd,
          quantity: qty,
          unitPrice: unitCost,
          remarks: t("importInboundRemark"),
        });
      }
    }

    for (let c = COL_SALES_START; c <= COL_SALES_END; c++) {
      const dateYmd = cellToYmd(dateRow[c]);
      const qty = toQty(row[c]);
      if (dateYmd && qty != null) {
        outboundSum += qty;
        movements.push({
          kind: "outbound",
          dateYmd,
          quantity: qty,
          unitPrice: retailPrice,
          remarks: t("importOutboundRemark"),
        });
      }
    }

    const stockCell = row[COL_STOCK];
    let stock: number;
    if (stockCell != null && stockCell !== "" && Number.isFinite(Number(stockCell))) {
      stock = Math.floor(Number(stockCell));
    } else {
      stock = Math.max(0, inboundSum - outboundSum);
    }

    out.push({ name, unitCost, retailPrice, stock, movements });
  }

  if (out.length === 0) throw new Error(t("excelNoValidRows"));

  return out;
}
