import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { toYmdAsiaShanghai } from "../dates";
import type { Transaction, TransactionKind } from "../types";
import { stitch } from "../stitchTokens";

function todayYmd(): string {
  return toYmdAsiaShanghai(new Date());
}

export type TransactionSubmitPayload = {
  kind: TransactionKind;
  date: string;
  quantity: number;
  unitPrice: number;
  remarks: string;
};

export type TransactionSubmitResult = { ok: true } | { ok: false; message: string };

export function TransactionDialog({
  open,
  onClose,
  kind,
  productId,
  productName,
  defaultUnitPrice,
  currentStock,
  editingTransaction,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  kind: TransactionKind;
  productId: string | null;
  productName?: string;
  defaultUnitPrice?: number;
  currentStock: number;
  editingTransaction?: Transaction | null;
  onSubmit: (payload: TransactionSubmitPayload) => TransactionSubmitResult;
}) {
  const [date, setDate] = useState(todayYmd());
  const [quantity, setQuantity] = useState("1");
  const [unitPrice, setUnitPrice] = useState(String(defaultUnitPrice ?? ""));
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isEdit = Boolean(editingTransaction);

  useEffect(() => {
    if (!open) return;
    if (editingTransaction) {
      setDate(editingTransaction.date);
      setQuantity(String(editingTransaction.quantity));
      setUnitPrice(String(editingTransaction.unitPrice));
      setRemarks(editingTransaction.remarks);
      setError(null);
    } else {
      setDate(todayYmd());
      setQuantity("1");
      setUnitPrice(String(defaultUnitPrice ?? ""));
      setRemarks("");
      setError(null);
    }
  }, [open, editingTransaction?.id, defaultUnitPrice, kind]);

  const handleSave = () => {
    setError(null);
    if (!productId) return;
    const qty = Number(quantity);
    const price = Number(unitPrice);
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError("请选择有效日期");
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      setError("请输入有效的数量");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError("请输入有效的单价");
      return;
    }

    const outboundLimit =
      kind === "outbound" && editingTransaction?.kind === "outbound"
        ? currentStock + editingTransaction.quantity
        : currentStock;

    if (kind === "outbound" && qty > outboundLimit) {
      setError(`库存不足（当前可用 ${outboundLimit} 件）`);
      return;
    }

    if (
      kind === "inbound" &&
      editingTransaction?.kind === "inbound" &&
      currentStock - editingTransaction.quantity + qty < 0
    ) {
      setError("调整后库存不能为负");
      return;
    }

    const result = onSubmit({
      kind,
      date,
      quantity: qty,
      unitPrice: price,
      remarks: remarks.trim() || "—",
    });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    onClose();
  };

  const titleAdd = kind === "inbound" ? "添加入库" : "添加销售";
  const titleEdit = kind === "inbound" ? "编辑入库" : "编辑销售";

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800, color: stitch.onSurface }}>
        {isEdit ? titleEdit : titleAdd}
        {productName ? ` · ${productName}` : ""}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField
            label="日期"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
          />
          <TextField
            label="数量"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            fullWidth
          />
          <TextField
            label="单价（元）"
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
            fullWidth
          />
          <TextField
            label="备注"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            fullWidth
            multiline
            minRows={2}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} sx={{ color: stitch.outline }}>
          取消
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          sx={{
            bgcolor: stitch.primaryContainer,
            color: stitch.onPrimaryContainer,
            fontWeight: 700,
            boxShadow: "none",
            "&:hover": { bgcolor: stitch.primaryContainer, opacity: 0.9, boxShadow: "none" },
          }}
        >
          保存
        </Button>
      </DialogActions>
    </Dialog>
  );
}
