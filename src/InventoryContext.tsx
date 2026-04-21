import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { normalizeTxDate } from "./dates";
import { t } from "./i18n";
import { normalizeInventoryState } from "./normalize";
import { loadFromDisk, saveToDisk } from "./persist";
import type { SmokingImportRow } from "./import/smokingInventoryXlsx";
import type { InventoryState, Product, Transaction, TransactionKind } from "./types";

interface InventoryContextValue {
  state: InventoryState;
  ready: boolean;
  selectedId: string | null;
  /** 若当前选中已删除或无效，回退到列表第一项 */
  effectiveSelectedId: string | null;
  setSelectedId: (id: string | null) => void;
  upsertProduct: (p: Product) => void;
  removeProduct: (id: string) => void;
  addTransaction: (input: {
    productId: string;
    kind: TransactionKind;
    date: string;
    quantity: number;
    unitPrice: number;
    remarks: string;
  }) => void;
  /** 更新单条进销记录（种类与商品不变），并同步修正库存 */
  updateTransaction: (
    id: string,
    input: {
      date: string;
      quantity: number;
      unitPrice: number;
      remarks: string;
    },
  ) => { ok: true } | { ok: false; message: string };
  /** 按「烟库存表」xlsx 合并导入：同名商品覆盖成本/零售价/库存并替换其进销记录，再追加导入单中的明细 */
  importSmokingInventory: (items: SmokingImportRow[]) => void;
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

function newId(): string {
  return crypto.randomUUID();
}

function tryUpdateTransaction(
  s: InventoryState,
  id: string,
  input: { date: string; quantity: number; unitPrice: number; remarks: string },
): { ok: true; state: InventoryState } | { ok: false; message: string } {
  const qty = Math.floor(input.quantity);
  if (qty <= 0) return { ok: false, message: t("qtyMustGtZero") };

  const tx = s.transactions.find((t) => t.id === id);
  if (!tx) return { ok: false, message: t("recordNotFound") };

  const p = s.products.find((x) => x.id === tx.productId);
  if (!p) return { ok: false, message: t("productNotFound") };

  const oldContrib = tx.kind === "inbound" ? tx.quantity : -tx.quantity;
  const newContrib = tx.kind === "inbound" ? qty : -qty;

  if (tx.kind === "outbound") {
    const stockWithout = p.stock - oldContrib;
    if (stockWithout < qty) return { ok: false, message: t("insufficientStock", { count: stockWithout }) };
  } else {
    const nextStock = p.stock - oldContrib + newContrib;
    if (nextStock < 0) return { ok: false, message: t("stockCannotNegative") };
  }

  const totalAmount = Math.round(input.unitPrice * qty * 100) / 100;
  const products = s.products.map((x) =>
    x.id === p.id ? { ...x, stock: p.stock - oldContrib + newContrib } : x,
  );
  const transactions = s.transactions.map((t) =>
    t.id === id
      ? {
          ...t,
          date: normalizeTxDate(input.date),
          quantity: qty,
          unitPrice: input.unitPrice,
          totalAmount,
          remarks: input.remarks,
        }
      : t,
  );

  return { ok: true, state: { ...s, products, transactions } };
}

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<InventoryState>({ products: [], transactions: [] });
  const [ready, setReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const loaded = await loadFromDisk();
        if (cancelled) return;
        const next =
          loaded != null ? normalizeInventoryState(loaded) : { products: [], transactions: [] };
        setState(next);
        setSelectedId(next.products[0]?.id ?? null);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void saveToDisk(state);
  }, [state, ready]);

  const upsertProduct = useCallback((p: Product) => {
    setState((s) => {
      const idx = s.products.findIndex((x) => x.id === p.id);
      const products =
        idx === -1 ? [...s.products, p] : s.products.map((x) => (x.id === p.id ? p : x));
      return { ...s, products };
    });
  }, []);

  const removeProduct = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      products: s.products.filter((p) => p.id !== id),
      transactions: s.transactions.filter((t) => t.productId !== id),
    }));
  }, []);

  const importSmokingInventory = useCallback((items: SmokingImportRow[]) => {
    if (items.length === 0) return;
    const firstName = items[0].name;
    let resolvedFirstId: string | null = null;
    setState((s) => {
      let products = [...s.products];
      let transactions = [...s.transactions];
      for (const item of items) {
        const existingIdx = products.findIndex((p) => p.name === item.name);
        let id: string;
        if (existingIdx >= 0) {
          id = products[existingIdx].id;
          transactions = transactions.filter((t) => t.productId !== id);
          products[existingIdx] = {
            ...products[existingIdx],
            unitCost: item.unitCost,
            retailPrice: item.retailPrice,
            stock: item.stock,
          };
        } else {
          id = newId();
          products.push({
            id,
            name: item.name,
            unitCost: item.unitCost,
            retailPrice: item.retailPrice,
            stock: item.stock,
          });
        }
        const newTx: Transaction[] = item.movements.map((m) => ({
          id: newId(),
          productId: id,
          kind: m.kind,
          date: normalizeTxDate(m.dateYmd),
          quantity: m.quantity,
          unitPrice: m.unitPrice,
          totalAmount: Math.round(m.quantity * m.unitPrice * 100) / 100,
          remarks: m.remarks,
        }));
        transactions = [...newTx, ...transactions];
      }
      resolvedFirstId = products.find((p) => p.name === firstName)?.id ?? null;
      return { products, transactions };
    });
    if (resolvedFirstId) setSelectedId(resolvedFirstId);
  }, []);

  const addTransaction = useCallback(
    (input: {
      productId: string;
      kind: TransactionKind;
      date: string;
      quantity: number;
      unitPrice: number;
      remarks: string;
    }) => {
      const qty = Math.floor(input.quantity);
      if (qty <= 0) return;
      const totalAmount = Math.round(input.unitPrice * qty * 100) / 100;
      const tx: Transaction = {
        id: newId(),
        productId: input.productId,
        kind: input.kind,
        date: normalizeTxDate(input.date),
        quantity: qty,
        unitPrice: input.unitPrice,
        totalAmount,
        remarks: input.remarks,
      };
      setState((s) => {
        const products = s.products.map((p) => {
          if (p.id !== input.productId) return p;
          const delta = input.kind === "inbound" ? qty : -qty;
          return { ...p, stock: p.stock + delta };
        });
        return { products, transactions: [tx, ...s.transactions] };
      });
    },
    [],
  );

  const updateTransaction = useCallback(
    (
      id: string,
      input: {
        date: string;
        quantity: number;
        unitPrice: number;
        remarks: string;
      },
    ): { ok: true } | { ok: false; message: string } => {
      let out: { ok: true } | { ok: false; message: string } = {
        ok: false,
        message: t("saveFailed"),
      };
      setState((s) => {
        const r = tryUpdateTransaction(s, id, input);
        if (!r.ok) {
          out = r;
          return s;
        }
        out = { ok: true };
        return r.state;
      });
      return out;
    },
    [],
  );

  const effectiveSelectedId = useMemo(() => {
    if (selectedId && state.products.some((p) => p.id === selectedId)) return selectedId;
    return state.products[0]?.id ?? null;
  }, [selectedId, state.products]);

  const value = useMemo(
    () => ({
      state,
      ready,
      selectedId,
      effectiveSelectedId,
      setSelectedId,
      upsertProduct,
      removeProduct,
      addTransaction,
      updateTransaction,
      importSmokingInventory,
    }),
    [
      state,
      ready,
      selectedId,
      effectiveSelectedId,
      upsertProduct,
      removeProduct,
      addTransaction,
      updateTransaction,
      importSmokingInventory,
    ],
  );

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory(): InventoryContextValue {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error("useInventory must be used within InventoryProvider");
  return ctx;
}
