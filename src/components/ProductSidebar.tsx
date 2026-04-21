import {
  Box,
  IconButton,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { t } from "../i18n";
import { parseSmokingInventoryXlsx } from "../import/smokingInventoryXlsx";
import { formatCny } from "../format";
import { useInventory } from "../InventoryContext";
import { stitch } from "../stitchTokens";
import { StitchIcon } from "./StitchIcon";

function stockPillSx(stock: number) {
  if (stock < 6) {
    return { bgcolor: "rgba(255, 218, 214, 0.2)", color: stitch.onErrorContainer };
  }
  if (stock <= 15) {
    return { bgcolor: "rgba(255, 221, 176, 0.4)", color: stitch.onTertiaryFixed };
  }
  return { bgcolor: "rgba(133, 250, 81, 0.2)", color: stitch.onSecondaryContainer };
}

export function ProductSidebar({ onAddClick }: { onAddClick: () => void }) {
  const { state, effectiveSelectedId, setSelectedId, importSmokingInventory } = useInventory();
  const [q, setQ] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerImport = () => fileInputRef.current?.click();

  const onImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const items = parseSmokingInventoryXlsx(buf);
      importSmokingInventory(items);
    } catch (err) {
      alert(err instanceof Error ? err.message : t("importFailed"));
    }
  };

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return state.products;
    return state.products.filter((p) => p.name.toLowerCase().includes(s));
  }, [q, state.products]);

  return (
    <Box
      component="section"
      className="custom-scrollbar"
      sx={{
        flex: "0 0 30%",
        minWidth: 260,
        display: "flex",
        flexDirection: "column",
        bgcolor: stitch.surfaceContainerLow,
        borderRight: "1px solid rgba(192, 199, 214, 0.1)",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <Stack spacing={3} sx={{ p: 3, pb: 2 }}>
        <Stack spacing={0} sx={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Typography
            sx={{
              fontSize: "1.25rem",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: stitch.onSurface,
            }}
          >
            {t("productList")}
          </Typography>
          <Stack spacing={0} sx={{ flexDirection: "row", alignItems: "center", gap: 1 }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              style={{ display: "none" }}
              onChange={onImportFile}
            />
            <IconButton
              onClick={triggerImport}
              sx={{
                p: 1,
                bgcolor: stitch.surfaceContainerLowest,
                color: stitch.primary,
                borderRadius: 2,
                boxShadow: 1,
                border: "1px solid rgba(0, 93, 170, 0.22)",
                "&:hover": { bgcolor: stitch.surfaceContainerHigh },
              }}
              aria-label={t("importInventoryExcelAria")}
              title={t("importInventoryExcelTitle")}
            >
              <StitchIcon name="file_upload" sx={{ fontSize: 22, display: "block" }} />
            </IconButton>
            <IconButton
              onClick={onAddClick}
              sx={{
                p: 1,
                bgcolor: stitch.primaryContainer,
                color: stitch.onPrimaryContainer,
                borderRadius: 2,
                boxShadow: 1,
                "&:hover": { bgcolor: stitch.primaryContainer, opacity: 0.9 },
              }}
              aria-label={t("addProductAria")}
            >
              <StitchIcon name="add" sx={{ fontSize: 22, display: "block" }} />
            </IconButton>
          </Stack>
        </Stack>
        <Box sx={{ position: "relative" }}>
          <TextField
            variant="standard"
            fullWidth
            placeholder={t("searchProductPlaceholder")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start" sx={{ mr: 0.5 }}>
                    <StitchIcon
                      name="search"
                      sx={{
                        fontSize: 22,
                        color: stitch.outline,
                        ".Mui-focused &": { color: stitch.primary },
                      }}
                    />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              "& .MuiInput-root": {
                bgcolor: stitch.surfaceContainerLowest,
                px: 1,
                pl: 0.5,
                "&:before": { borderBottomColor: "rgba(192, 199, 214, 0.4)" },
                "&:hover:not(.Mui-disabled):before": { borderBottomColor: "rgba(192, 199, 214, 0.4)" },
                "&:after": { borderBottomColor: stitch.primary },
              },
              "& .MuiInputBase-input": {
                py: 1.25,
                pl: 0.5,
                fontSize: "0.875rem",
                color: stitch.onSurface,
              },
            }}
          />
        </Box>
      </Stack>

      <TableContainer sx={{ flex: 1, overflow: "auto" }} className="custom-scrollbar">
        <Table stickyHeader size="small" sx={{ borderCollapse: "collapse" }}>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  bgcolor: stitch.surfaceContainerLow,
                  color: stitch.outline,
                  fontSize: "10px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  py: 1.5,
                  px: 3,
                  border: "none",
                  zIndex: 2,
                }}
              >
                {t("productName")}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  bgcolor: stitch.surfaceContainerLow,
                  color: stitch.outline,
                  fontSize: "10px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  py: 1.5,
                  px: 2,
                  border: "none",
                  zIndex: 2,
                }}
              >
                {t("price")}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  bgcolor: stitch.surfaceContainerLow,
                  color: stitch.outline,
                  fontSize: "10px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  py: 1.5,
                  px: 2,
                  border: "none",
                  zIndex: 2,
                }}
              >
                {t("stock")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody sx={{ fontSize: "0.875rem" }}>
            {filtered.map((p) => {
              const selected = p.id === effectiveSelectedId;
              return (
                <TableRow
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  sx={{
                    cursor: "pointer",
                    bgcolor: selected ? stitch.surfaceContainerHighest : "transparent",
                    transition: "background-color 0.15s",
                    borderBottom: "1px solid rgba(192, 199, 214, 0.05)",
                    "&:hover": {
                      bgcolor: selected ? stitch.surfaceContainerHighest : stitch.surfaceContainerHigh,
                    },
                  }}
                >
                  <TableCell sx={{ px: 3, py: 2, border: "none" }}>
                    <Typography sx={{ fontWeight: 700, color: stitch.onSurface }} noWrap title={p.name}>
                      {p.name}
                    </Typography>
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{
                      px: 2,
                      py: 2,
                      border: "none",
                      fontWeight: 600,
                      fontVariantNumeric: "tabular-nums",
                      color: selected ? stitch.primary : stitch.onSurface,
                    }}
                  >
                    {formatCny(p.retailPrice)}
                  </TableCell>
                  <TableCell align="right" sx={{ px: 2, py: 2, border: "none", fontVariantNumeric: "tabular-nums" }}>
                    <Box
                      component="span"
                      sx={{
                        display: "inline-block",
                        px: 1,
                        py: 0.25,
                        borderRadius: "999px",
                        fontSize: "10px",
                        fontWeight: 700,
                        ...stockPillSx(p.stock),
                      }}
                    >
                      {p.stock}
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
