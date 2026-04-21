export type TransactionKind = "inbound" | "outbound";

export interface Transaction {
  id: string;
  productId: string;
  kind: TransactionKind;
  /** 业务日期 yyyy-mm-dd */
  date: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  remarks: string;
}

export interface Product {
  id: string;
  name: string;
  retailPrice: number;
  unitCost: number;
  stock: number;
}

export interface InventoryState {
  products: Product[];
  transactions: Transaction[];
}
