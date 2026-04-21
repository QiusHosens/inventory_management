import {
  Box,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { formatCny2 } from "../format";
import { locale, t as tr } from "../i18n";
import { formatDisplayDate } from "../metrics";
import { useInventory } from "../InventoryContext";
import { stitch } from "../stitchTokens";
import type { Transaction, TransactionKind } from "../types";
import { StitchIcon } from "./StitchIcon";
import { TransactionDialog } from "./TransactionDialog";

const PAGE_SIZE = 10;

type SortKey = "date" | "quantity" | "unitPrice" | "totalAmount" | "remarks";

function compareTx(a: Transaction, b: Transaction, key: SortKey): number {
  switch (key) {
    case "date":
      return a.date.localeCompare(b.date);
    case "quantity":
      return a.quantity - b.quantity;
    case "unitPrice":
      return a.unitPrice - b.unitPrice;
    case "totalAmount":
      return a.totalAmount - b.totalAmount;
    case "remarks":
      return a.remarks.localeCompare(b.remarks, locale);
    default:
      return 0;
  }
}

export function TransactionSection({ productId }: { productId: string | null }) {
  const { state, addTransaction, updateTransaction } = useInventory();
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");
  const [filterFromFocused, setFilterFromFocused] = useState(false);
  const [filterToFocused, setFilterToFocused] = useState(false);

  const kind: TransactionKind = tab === 0 ? "inbound" : "outbound";

  useEffect(() => {
    setDialogOpen(false);
    setEditingTx(null);
  }, [tab]);

  useEffect(() => {
    setPage(1);
  }, [tab, sortKey, sortDir, filterFrom, filterTo, productId]);

  const baseRows = useMemo(() => {
    if (!productId) return [];
    return state.transactions.filter((t) => t.productId === productId && t.kind === kind);
  }, [state.transactions, productId, kind]);

  const filteredRows = useMemo(() => {
    return baseRows.filter((t) => {
      if (filterFrom && t.date < filterFrom) return false;
      if (filterTo && t.date > filterTo) return false;
      return true;
    });
  }, [baseRows, filterFrom, filterTo]);

  const rows = useMemo(() => {
    const copy = [...filteredRows];
    const mul = sortDir === "asc" ? 1 : -1;
    copy.sort((a, b) => compareTx(a, b, sortKey) * mul);
    return copy;
  }, [filteredRows, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const paged = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const product = state.products.find((p) => p.id === productId);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const tabBtnSx = (active: boolean) => ({
    px: 4,
    py: 2,
    display: "flex",
    alignItems: "center",
    gap: 1,
    fontSize: "0.875rem",
    fontWeight: 700,
    minHeight: 48,
    textTransform: "none" as const,
    borderRadius: 0,
    color: active ? stitch.primary : stitch.outline,
    borderBottom: active ? `2px solid ${stitch.primary}` : "2px solid transparent",
    "&:hover": {
      bgcolor: "transparent",
      color: stitch.onSurface,
    },
  });

  const sortProps = (key: SortKey) => ({
    active: sortKey === key,
    direction: sortDir,
    onClick: () => handleSort(key),
  });

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        bgcolor: stitch.surfaceContainerLowest,
        borderRadius: "12px",
        border: "1px solid rgba(192, 199, 214, 0.1)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: "none",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(192, 199, 214, 0.1)",
          gap: 1,
        }}
      >
        <Box sx={{ display: "flex" }}>
          <Button
            variant="text"
            disableRipple
            onClick={() => {
              setTab(0);
            }}
            sx={tabBtnSx(tab === 0)}
            startIcon={<StitchIcon name="login" sx={{ fontSize: 18 }} />}
          >
            {tr("inboundDetails")}
          </Button>
          <Button
            variant="text"
            disableRipple
            onClick={() => {
              setTab(1);
            }}
            sx={tabBtnSx(tab === 1)}
            startIcon={<StitchIcon name="logout" sx={{ fontSize: 18 }} />}
          >
            {tr("salesDetails")}
          </Button>
        </Box>
        <Button
          variant="text"
          onClick={() => {
            setEditingTx(null);
            setDialogOpen(true);
          }}
          disabled={!productId}
          startIcon={<StitchIcon name="add" sx={{ fontSize: 18 }} />}
          sx={{
            mr: 2,
            mb: { xs: 1, sm: 0 },
            color: stitch.onPrimaryContainer,
            bgcolor: stitch.primaryContainer,
            fontWeight: 700,
            borderRadius: 2,
            px: 2,
            py: 0.75,
            "&:hover": { bgcolor: stitch.primaryContainer, opacity: 0.92 },
            "&.Mui-disabled": { opacity: 0.5, color: stitch.onPrimaryContainer },
          }}
        >
          {kind === "inbound" ? tr("addInbound") : tr("addSales")}
        </Button>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 2,
          px: 2,
          py: 1.5,
          borderBottom: "1px solid rgba(192, 199, 214, 0.08)",
          bgcolor: "rgba(239, 244, 255, 0.35)",
        }}
      >
        <Box sx={{ position: "relative", width: 160 }}>
          <TextField
            size="small"
            type="date"
            label={tr("startDate")}
            value={filterFrom}
            onChange={(e) => setFilterFrom(e.target.value)}
            onFocus={() => setFilterFromFocused(true)}
            onBlur={() => setFilterFromFocused(false)}
            slotProps={{
              htmlInput: { placeholder: tr("ymdPlaceholder") },
              inputLabel: { shrink: true },
            }}
            sx={{
              width: "100%",
              "& .MuiOutlinedInput-input": {
                color:
                  filterFrom || filterFromFocused ? stitch.onSurface : "transparent",
                caretColor: filterFrom || filterFromFocused ? "auto" : "transparent",
              },
            }}
          />
          {!filterFrom && !filterFromFocused ? (
            <Typography
              component="span"
              sx={{
                position: "absolute",
                left: 14,
                bottom: 9,
                pointerEvents: "none",
                fontSize: "0.875rem",
                lineHeight: 1.4375,
                color: stitch.outlineVariant,
              }}
            >
              {tr("ymdPlaceholder")}
            </Typography>
          ) : null}
        </Box>
        <Box sx={{ position: "relative", width: 160 }}>
          <TextField
            size="small"
            type="date"
            label={tr("endDate")}
            value={filterTo}
            onChange={(e) => setFilterTo(e.target.value)}
            onFocus={() => setFilterToFocused(true)}
            onBlur={() => setFilterToFocused(false)}
            slotProps={{
              htmlInput: { placeholder: tr("ymdPlaceholder") },
              inputLabel: { shrink: true },
            }}
            sx={{
              width: "100%",
              "& .MuiOutlinedInput-input": {
                color: filterTo || filterToFocused ? stitch.onSurface : "transparent",
                caretColor: filterTo || filterToFocused ? "auto" : "transparent",
              },
            }}
          />
          {!filterTo && !filterToFocused ? (
            <Typography
              component="span"
              sx={{
                position: "absolute",
                left: 14,
                bottom: 9,
                pointerEvents: "none",
                fontSize: "0.875rem",
                lineHeight: 1.4375,
                color: stitch.outlineVariant,
              }}
            >
              {tr("ymdPlaceholder")}
            </Typography>
          ) : null}
        </Box>
        <Button
          size="small"
          variant="outlined"
          onClick={() => {
            setFilterFrom("");
            setFilterTo("");
          }}
          sx={{ borderColor: stitch.outlineVariant, color: stitch.outline }}
        >
          {tr("clearDate")}
        </Button>
      </Box>

      <TableContainer
        sx={{
          flex: 1,
          minHeight: 0,
          overflowX: "hidden",
          overflowY: "auto",
        }}
        className="custom-scrollbar"
      >
        <Table
          size="small"
          sx={{
            width: "100%",
            tableLayout: "fixed",
            borderCollapse: "collapse",
          }}
        >
          <TableHead>
            <TableRow
              sx={{
                bgcolor: "rgba(239, 244, 255, 0.5)",
                "& th": {
                  fontSize: "11px",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  fontWeight: 700,
                  color: stitch.outline,
                  border: "none",
                  py: 2,
                },
              }}
            >
              <TableCell sx={{ px: 1.5, width: "11%" }}>
                <TableSortLabel {...sortProps("date")} sx={{ "& .MuiTableSortLabel-icon": { opacity: 0.6 } }}>
                  {tr("date")}
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ px: 1.5, width: "20%" }}>{tr("productName")}</TableCell>
              <TableCell align="right" sx={{ px: 1, width: "8%" }}>
                <TableSortLabel {...sortProps("quantity")} sx={{ "& .MuiTableSortLabel-icon": { opacity: 0.6 } }}>
                  {tr("quantity")}
                </TableSortLabel>
              </TableCell>
              <TableCell align="right" sx={{ px: 1, width: "12%" }}>
                <TableSortLabel {...sortProps("unitPrice")} sx={{ "& .MuiTableSortLabel-icon": { opacity: 0.6 } }}>
                  {tr("price")}
                </TableSortLabel>
              </TableCell>
              <TableCell align="right" sx={{ px: 1.5, width: "12%" }}>
                <TableSortLabel {...sortProps("totalAmount")} sx={{ "& .MuiTableSortLabel-icon": { opacity: 0.6 } }}>
                  {tr("totalAmount")}
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ px: 1.5, width: "31%" }}>
                <TableSortLabel {...sortProps("remarks")} sx={{ "& .MuiTableSortLabel-icon": { opacity: 0.6 } }}>
                  {tr("remarks")}
                </TableSortLabel>
              </TableCell>
              <TableCell align="right" sx={{ px: 0.5, width: "6%" }}>
                {tr("actions")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody
            sx={{
              fontSize: "0.875rem",
              "& tr": { borderColor: "rgba(192, 199, 214, 0.1)" },
            }}
          >
            {paged.map((t) => (
              <TableRow
                key={t.id}
                sx={{
                  "&:hover": { bgcolor: "rgba(239, 244, 255, 0.3)" },
                  "& td": { borderColor: "rgba(192, 199, 214, 0.1)" },
                }}
              >
                <TableCell
                  sx={{
                    px: 1.5,
                    py: 2,
                    color: stitch.onSurfaceVariant,
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatDisplayDate(t.date)}
                </TableCell>
                <TableCell
                  title={product?.name}
                  sx={{
                    px: 1.5,
                    py: 2,
                    fontWeight: 700,
                    color: stitch.onSurface,
                    maxWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {product?.name ?? "—"}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    px: 1,
                    py: 2,
                    fontVariantNumeric: "tabular-nums",
                    fontWeight: 700,
                    color: t.kind === "inbound" ? stitch.secondary : stitch.error,
                    whiteSpace: "nowrap",
                  }}
                >
                  {t.kind === "inbound" ? `+${t.quantity}` : `-${t.quantity}`}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    px: 1,
                    py: 2,
                    fontVariantNumeric: "tabular-nums",
                    color: stitch.outlineVariant,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {formatCny2(t.unitPrice)}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    px: 1.5,
                    py: 2,
                    fontVariantNumeric: "tabular-nums",
                    fontWeight: 700,
                    color: stitch.onSurface,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {formatCny2(t.totalAmount)}
                </TableCell>
                <TableCell
                  title={t.remarks}
                  sx={{
                    px: 1.5,
                    py: 2,
                    fontSize: "0.75rem",
                    color: stitch.outline,
                    fontStyle: "italic",
                    wordBreak: "break-word",
                    overflowWrap: "anywhere",
                    verticalAlign: "top",
                  }}
                >
                  {t.remarks}
                </TableCell>
                <TableCell align="right" sx={{ px: 0.5, py: 0.5 }}>
                  <IconButton
                    size="small"
                    aria-label={tr("editAria")}
                    onClick={() => {
                      setEditingTx(t);
                      setDialogOpen(true);
                    }}
                    sx={{
                      color: stitch.primary,
                      "&:hover": { bgcolor: "rgba(59, 130, 246, 0.08)" },
                    }}
                  >
                    <StitchIcon name="edit" sx={{ fontSize: 20 }} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!productId || paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} sx={{ border: "none" }}>
                  <Typography sx={{ py: 4, textAlign: "center", color: stitch.outline }}>
                    {productId ? tr("noRecords") : tr("selectProductFirst")}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </TableContainer>

      <Box
        sx={{
          px: 3,
          py: 2,
          bgcolor: stitch.surfaceContainerLowest,
          borderTop: "1px solid rgba(192, 199, 214, 0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          sx={{
            fontSize: "10px",
            fontWeight: 700,
            color: stitch.outline,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
          }}
        >
          {tr("totalRecords", { count: rows.length })}
        </Typography>
        <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
          <IconButton
            size="small"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            sx={{
              p: 0.5,
              borderRadius: 1,
              color: stitch.outline,
              "&:hover": { bgcolor: stitch.surfaceContainerLow },
              "&.Mui-disabled": { color: stitch.outlineVariant },
            }}
            aria-label={tr("prevPageAria")}
          >
            <StitchIcon name="chevron_left" sx={{ fontSize: 18 }} />
          </IconButton>
          <Box
            sx={{
              px: 1,
              py: 0.25,
              borderRadius: 1,
              bgcolor: stitch.primaryContainer,
              color: stitch.onPrimary,
              fontSize: "10px",
              fontWeight: 700,
              minWidth: 24,
              textAlign: "center",
            }}
          >
            {safePage}
          </Box>
          <IconButton
            size="small"
            disabled={safePage >= pageCount}
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            sx={{
              p: 0.5,
              borderRadius: 1,
              color: stitch.outline,
              "&:hover": { bgcolor: stitch.surfaceContainerLow },
              "&.Mui-disabled": { color: stitch.outlineVariant },
            }}
            aria-label={tr("nextPageAria")}
          >
            <StitchIcon name="chevron_right" sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
      </Box>

      <TransactionDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingTx(null);
        }}
        kind={kind}
        productId={productId}
        productName={product?.name}
        defaultUnitPrice={kind === "inbound" ? product?.unitCost : product?.retailPrice}
        currentStock={product?.stock ?? 0}
        editingTransaction={editingTx}
        onSubmit={(payload) => {
          if (!productId) return { ok: false, message: tr("noProductSelected") };
          if (editingTx) {
            return updateTransaction(editingTx.id, {
              date: payload.date,
              quantity: payload.quantity,
              unitPrice: payload.unitPrice,
              remarks: payload.remarks,
            });
          }
          addTransaction({ productId, ...payload });
          setPage(1);
          return { ok: true };
        }}
      />
    </Box>
  );
}
