import { Box, Stack, Typography } from "@mui/material";
import { formatCny, formatTrendPct } from "../format";
import { t } from "../i18n";
import type { ProductMetrics } from "../metrics";
import { stitch } from "../stitchTokens";
import { StitchIcon } from "./StitchIcon";

export function MetricCards({ m }: { m: ProductMetrics }) {
  const inboundTrend = m.inboundTrendPct;
  const salesTrend = m.salesTrendPct;
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
        gap: 2,
        mb: 2,
      }}
    >
      <Box
        sx={{
          p: 2,
          borderRadius: "12px",
          bgcolor: stitch.surfaceContainerLow,
          boxShadow: "0 1px 4px rgba(11, 28, 48, 0.05)",
          transition: "all 0.2s",
          "&:hover": { bgcolor: stitch.surfaceContainerHigh },
        }}
      >
        <Stack spacing={0} sx={{ flexDirection: "row", alignItems: "center", gap: 1.25, mb: 1.25 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "rgba(133, 250, 81, 0.3)",
              color: stitch.onSecondaryContainer,
            }}
          >
            <StitchIcon name="input" square size={19} />
          </Box>
          <Typography
            sx={{
              fontSize: "10px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: stitch.outline,
            }}
          >
            {t("metricInbound")}
          </Typography>
        </Stack>
        <Typography sx={{ fontSize: "1.45rem", fontWeight: 900, fontVariantNumeric: "tabular-nums", color: stitch.onSurface }}>
          {m.inboundThisMonth}
        </Typography>
        <Stack spacing={0.5} sx={{ flexDirection: "row", alignItems: "center", mt: 0.5 }}>
          <StitchIcon
            name={inboundTrend != null && inboundTrend < 0 ? "trending_down" : "trending_up"}
            sx={{ fontSize: 14, color: stitch.onSecondaryContainer }}
          />
          <Typography sx={{ fontSize: "10px", fontWeight: 600, color: stitch.onSecondaryContainer }}>
            {t("metricVsLastMonth", { pct: formatTrendPct(inboundTrend) })}
          </Typography>
        </Stack>
      </Box>

      <Box
        sx={{
          p: 2,
          borderRadius: "12px",
          bgcolor: stitch.surfaceContainerLow,
          boxShadow: "0 1px 4px rgba(11, 28, 48, 0.05)",
          transition: "all 0.2s",
          "&:hover": { bgcolor: stitch.surfaceContainerHigh },
        }}
      >
        <Stack spacing={0} sx={{ flexDirection: "row", alignItems: "center", gap: 1.25, mb: 1.25 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "rgba(255, 218, 214, 0.3)",
              color: stitch.onErrorContainer,
            }}
          >
            <StitchIcon name="output" square size={19} />
          </Box>
          <Typography
            sx={{
              fontSize: "10px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: stitch.outline,
            }}
          >
            {t("metricSales")}
          </Typography>
        </Stack>
        <Typography sx={{ fontSize: "1.45rem", fontWeight: 900, fontVariantNumeric: "tabular-nums", color: stitch.onSurface }}>
          {m.salesThisMonth}
        </Typography>
        <Stack spacing={0.5} sx={{ flexDirection: "row", alignItems: "center", mt: 0.5 }}>
          <StitchIcon
            name={salesTrend != null && salesTrend < 0 ? "trending_down" : "trending_up"}
            sx={{
              fontSize: 14,
              color: salesTrend != null && salesTrend < 0 ? stitch.onErrorContainer : stitch.onSecondaryContainer,
            }}
          />
          <Typography
            sx={{
              fontSize: "10px",
              fontWeight: 600,
              color: salesTrend != null && salesTrend < 0 ? stitch.onErrorContainer : stitch.onSecondaryContainer,
            }}
          >
            {t("metricVsLastMonth", { pct: formatTrendPct(salesTrend) })}
          </Typography>
        </Stack>
      </Box>

      <Box
        sx={{
          p: 2,
          borderRadius: "12px",
          bgcolor: stitch.surfaceContainerLow,
          boxShadow: "0 1px 4px rgba(11, 28, 48, 0.05)",
          transition: "all 0.2s",
          "&:hover": { bgcolor: stitch.surfaceContainerHigh },
        }}
      >
        <Stack spacing={0} sx={{ flexDirection: "row", alignItems: "center", gap: 1.25, mb: 1.25 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "rgba(255, 221, 176, 0.3)",
              color: stitch.onTertiaryFixed,
            }}
          >
            <StitchIcon name="account_balance_wallet" square size={19} />
          </Box>
          <Typography
            sx={{
              fontSize: "10px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: stitch.outline,
            }}
          >
            {t("metricGrossProfit")}
          </Typography>
        </Stack>
        <Typography sx={{ fontSize: "1.45rem", fontWeight: 900, fontVariantNumeric: "tabular-nums", color: stitch.onSurface }}>
          {formatCny(m.grossProfitThisMonth)}
        </Typography>
        <Typography sx={{ fontSize: "10px", fontWeight: 600, color: stitch.outline, mt: 0.5 }}>
          {t("metricThisMonth")}
        </Typography>
      </Box>

      <Box
        sx={{
          p: 2,
          borderRadius: "12px",
          bgcolor: stitch.primaryContainer,
          color: stitch.onPrimaryContainer,
          boxShadow: "0 2px 10px rgba(0, 93, 170, 0.18)",
        }}
      >
        <Stack spacing={0} sx={{ flexDirection: "row", alignItems: "center", gap: 1.25, mb: 1.25 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "rgba(255,255,255,0.2)",
            }}
          >
            <StitchIcon name="inventory_2" square size={19} sx={{ color: stitch.onPrimaryContainer }} />
          </Box>
          <Typography
            sx={{
              fontSize: "10px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "rgba(254, 252, 255, 0.7)",
            }}
          >
            {t("metricAvailableStock")}
          </Typography>
        </Stack>
        <Typography sx={{ fontSize: "1.45rem", fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>
          {m.stock}
        </Typography>
        <Typography sx={{ fontSize: "10px", fontWeight: 600, color: "rgba(254, 252, 255, 0.7)", mt: 0.5 }}>
          {t("metricStockNow")}
        </Typography>
      </Box>
    </Box>
  );
}
