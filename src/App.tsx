import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { computeProductMetrics } from "./metrics";
import { useInventory } from "./InventoryContext";
import { t } from "./i18n";
import { stitch } from "./stitchTokens";
import { MetricCards } from "./components/MetricCards";
import { ProductDialog } from "./components/ProductDialog";
import { ProductSidebar } from "./components/ProductSidebar";
import { ProductSummaryCard } from "./components/ProductSummaryCard";
import { TransactionSection } from "./components/TransactionSection";

export default function App() {
  const { state, ready, effectiveSelectedId, upsertProduct, removeProduct } = useInventory();
  const [productDialog, setProductDialog] = useState<{ open: boolean; edit: (typeof state.products)[0] | null }>(
    { open: false, edit: null },
  );
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const selected = useMemo(
    () => state.products.find((p) => p.id === effectiveSelectedId) ?? null,
    [state.products, effectiveSelectedId],
  );

  const metrics = useMemo(() => {
    if (!selected) return null;
    return computeProductMetrics(selected, state.transactions);
  }, [selected, state.transactions]);

  if (!ready) {
    return (
      <Box
        sx={{
          height: "100vh",
          display: "grid",
          placeItems: "center",
          bgcolor: stitch.background,
        }}
      >
        <Stack spacing={2} sx={{ alignItems: "center" }}>
          <CircularProgress sx={{ color: stitch.primaryContainer }} />
          <Typography sx={{ color: stitch.outline }}>{t("loadingLocalData")}</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      component="main"
      sx={{
        height: "100vh",
        minHeight: 0,
        display: "flex",
        overflow: "hidden",
        bgcolor: stitch.background,
      }}
    >
      <ProductSidebar onAddClick={() => setProductDialog({ open: true, edit: null })} />
      <Box
        component="section"
        sx={{
          flex: "0 0 70%",
          minWidth: 0,
          minHeight: 0,
          alignSelf: "stretch",
          bgcolor: stitch.surface,
          display: "flex",
          flexDirection: "column",
          pt: 2.5,
          px: 4,
          pb: 3,
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        {!selected ? (
          <Stack spacing={2} sx={{ alignItems: "center", justifyContent: "center", py: 12 }}>
            <Typography sx={{ color: stitch.outline }}>{t("noProductsYet")}</Typography>
            <Button
              onClick={() => setProductDialog({ open: true, edit: null })}
              sx={{
                bgcolor: stitch.primaryContainer,
                color: stitch.onPrimaryContainer,
                fontWeight: 700,
                px: 3,
                py: 1,
                borderRadius: 2,
                "&:hover": { bgcolor: stitch.primaryContainer, opacity: 0.9 },
              }}
            >
              {t("addFirstProduct")}
            </Button>
          </Stack>
        ) : (
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <Box sx={{ flexShrink: 0 }}>
              <ProductSummaryCard
                product={selected}
                onEdit={() => setProductDialog({ open: true, edit: selected })}
                onDelete={() => setDeleteId(selected.id)}
              />
            </Box>
            {metrics ? (
              <Box sx={{ flexShrink: 0 }}>
                <MetricCards m={metrics} />
              </Box>
            ) : null}
            <Box
              sx={{
                flex: 1,
                minHeight: 320,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <TransactionSection productId={effectiveSelectedId} />
            </Box>
          </Box>
        )}
      </Box>

      <ProductDialog
        open={productDialog.open}
        initial={productDialog.edit}
        onClose={() => setProductDialog({ open: false, edit: null })}
        onSave={(p) => upsertProduct(p)}
      />

      <Dialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        slotProps={{ paper: { sx: { borderRadius: "12px" } } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: stitch.onSurface }}>{t("deleteProductTitle")}</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: stitch.onSurfaceVariant }}>
            {t("deleteProductConfirm")}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteId(null)} sx={{ color: stitch.outline }}>
            {t("cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              if (deleteId) removeProduct(deleteId);
              setDeleteId(null);
            }}
            sx={{
              bgcolor: stitch.error,
              color: stitch.onPrimary,
              fontWeight: 700,
              "&:hover": { bgcolor: stitch.error, opacity: 0.9 },
            }}
          >
            {t("delete")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
