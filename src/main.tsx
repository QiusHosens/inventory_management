import CssBaseline from "@mui/material/CssBaseline";
import GlobalStyles from "@mui/material/GlobalStyles";
import { ThemeProvider } from "@mui/material/styles";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { InventoryProvider } from "./InventoryContext";
import { t } from "./i18n";
import { stitch } from "./stitchTokens";
import { appTheme } from "./theme";

const globalCss = {
  ".material-symbols-outlined": {
    fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24",
  },
  ".custom-scrollbar::-webkit-scrollbar": { width: "4px" },
  ".custom-scrollbar::-webkit-scrollbar-track": { background: "transparent" },
  ".custom-scrollbar::-webkit-scrollbar-thumb": {
    background: stitch.outlineVariant,
    borderRadius: "10px",
  },
};

document.documentElement.lang = t("htmlLang");
document.title = t("appName");

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <GlobalStyles styles={globalCss} />
      <InventoryProvider>
        <App />
      </InventoryProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
