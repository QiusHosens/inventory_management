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
import { t } from "../i18n";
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
      setError(t("invalidDate"));
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      setError(t("invalidQuantity"));
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError(t("invalidUnitPrice"));
      return;
    }

    const outboundLimit =
      kind === "outbound" && editingTransaction?.kind === "outbound"
        ? currentStock + editingTransaction.quantity
        : currentStock;

    if (kind === "outbound" && qty > outboundLimit) {
      setError(t("insufficientStock", { count: outboundLimit }));
      return;
    }

    if (
      kind === "inbound" &&
      editingTransaction?.kind === "inbound" &&
      currentStock - editingTransaction.quantity + qty < 0
    ) {
      setError(t("stockCannotNegative"));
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

  const titleAdd = kind === "inbound" ? t("addInbound") : t("addSales");
  const titleEdit = kind === "inbound" ? t("editInbound") : t("editSales");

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
            label={t("date")}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
          />
          <TextField
            label={t("quantity")}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            fullWidth
          />
          <TextField
            label={t("unitPriceYuan")}
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
            fullWidth
          />
          <TextField
            label={t("remarks")}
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
          {t("cancel")}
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
          {t("save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
