import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { t } from "../i18n";
import type { Product } from "../types";
import { stitch } from "../stitchTokens";

export function ProductDialog({
  open,
  onClose,
  initial,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  initial: Product | null;
  onSave: (p: Product) => void;
}) {
  const isEdit = Boolean(initial);
  const [name, setName] = useState("");
  const [retailPrice, setRetailPrice] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [stock, setStock] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setRetailPrice(String(initial.retailPrice));
      setUnitCost(String(initial.unitCost));
      setStock(String(initial.stock));
    } else {
      setName("");
      setRetailPrice("");
      setUnitCost("");
      setStock("0");
    }
  }, [open, initial]);

  const handleSave = () => {
    const rp = Number(retailPrice);
    const uc = Number(unitCost);
    const st = Number(stock);
    if (!name.trim()) return;
    if (!Number.isFinite(rp) || !Number.isFinite(uc) || !Number.isFinite(st)) return;
    const p: Product = {
      id: initial?.id ?? crypto.randomUUID(),
      name: name.trim(),
      retailPrice: rp,
      unitCost: uc,
      stock: Math.max(0, Math.floor(st)),
    };
    onSave(p);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800, color: stitch.onSurface }}>
        {isEdit ? t("editProduct") : t("addProduct")}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField label={t("name")} value={name} onChange={(e) => setName(e.target.value)} fullWidth />
          <TextField
            label={t("retailPrice")}
            value={retailPrice}
            onChange={(e) => setRetailPrice(e.target.value)}
            fullWidth
          />
          <TextField
            label={t("unitCost")}
            value={unitCost}
            onChange={(e) => setUnitCost(e.target.value)}
            fullWidth
          />
          <TextField label={t("currentStock")} value={stock} onChange={(e) => setStock(e.target.value)} fullWidth />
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
