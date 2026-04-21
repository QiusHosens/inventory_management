import { createTheme } from "@mui/material/styles";
import { stitch } from "./stitchTokens";

export const appTheme = createTheme({
  palette: {
    mode: "light",
    primary: { main: stitch.primary, contrastText: stitch.onPrimary },
    secondary: { main: stitch.secondary, contrastText: stitch.onPrimary },
    error: { main: stitch.error, contrastText: stitch.onPrimary },
    success: { main: stitch.secondary, contrastText: stitch.onPrimary },
    background: { default: stitch.background, paper: stitch.surfaceContainerLowest },
    text: { primary: stitch.onSurface, secondary: stitch.onSurfaceVariant },
    divider: "rgba(192, 199, 214, 0.1)",
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 800, letterSpacing: "-0.02em" },
    h6: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 700 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: stitch.background,
          color: stitch.onSurface,
          fontFamily: '"Inter", sans-serif',
        },
      },
    },
    MuiButton: {
      styleOverrides: { root: { textTransform: "none" } },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: "12px",
          backgroundColor: stitch.surfaceContainerLowest,
        },
      },
    },
  },
});
