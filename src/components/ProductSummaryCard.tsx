import { Box, IconButton, Stack, Typography } from "@mui/material";
import { formatCny2 } from "../format";
import { t } from "../i18n";
import type { Product } from "../types";
import { stitch } from "../stitchTokens";
import { StitchIcon } from "./StitchIcon";

export function ProductSummaryCard({
  product,
  onEdit,
  onDelete,
}: {
  product: Product;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "12px",
        bgcolor: stitch.surfaceContainerLowest,
        boxShadow: "0 2px 8px rgba(11, 28, 48, 0.06)",
        mb: 2,
      }}
    >
      <Stack spacing={0} sx={{ flexDirection: { xs: "column", md: "row" } }}>
        <Box sx={{ flex: 1, p: 2.5, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <Box>
            <Stack spacing={0} sx={{ flexDirection: "row", justifyContent: "flex-end", mb: 1 }}>
              <IconButton
                onClick={onEdit}
                size="small"
                sx={{ color: stitch.outline, "&:hover": { color: stitch.primary, bgcolor: "transparent" } }}
                aria-label={t("editAria")}
              >
                <StitchIcon name="edit" size={20} />
              </IconButton>
              <IconButton
                onClick={onDelete}
                size="small"
                sx={{ color: stitch.outline, "&:hover": { color: stitch.error, bgcolor: "transparent" } }}
                aria-label={t("deleteAria")}
              >
                <StitchIcon name="delete" size={20} />
              </IconButton>
            </Stack>
            <Typography
              sx={{
                fontSize: "1.65rem",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                color: stitch.onSurface,
                mb: 2,
                lineHeight: 1.2,
              }}
            >
              {product.name}
            </Typography>
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
              gap: 2,
              pt: 2,
              borderTop: "1px solid rgba(192, 199, 214, 0.2)",
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: "10px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: stitch.outline,
                  mb: 0.5,
                }}
              >
                {t("retailPrice")}
              </Typography>
              <Typography
                sx={{
                  fontSize: "1.2rem",
                  fontWeight: 900,
                  fontVariantNumeric: "tabular-nums",
                  color: stitch.primary,
                }}
              >
                {formatCny2(product.retailPrice)}
              </Typography>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: "10px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: stitch.outline,
                  mb: 0.5,
                }}
              >
                {t("unitCost")}
              </Typography>
              <Typography
                sx={{
                  fontSize: "1.2rem",
                  fontWeight: 900,
                  fontVariantNumeric: "tabular-nums",
                  color: stitch.onSurface,
                }}
              >
                {formatCny2(product.unitCost)}
              </Typography>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: "10px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: stitch.outline,
                  mb: 0.5,
                }}
              >
                {t("currentStock")}
              </Typography>
              <Typography
                sx={{
                  fontSize: "1.2rem",
                  fontWeight: 900,
                  fontVariantNumeric: "tabular-nums",
                  color: stitch.secondary,
                }}
              >
                {product.stock} {t("unitSuffix")}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Stack>
    </Box>
  );
}
