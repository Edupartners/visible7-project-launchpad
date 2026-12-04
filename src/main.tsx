import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "@fontsource-variable/rethink-sans";
import "./index.css";
import { capturePromoFromUrl } from "./lib/promo";
import { AppErrorBoundary } from "./components/AppErrorBoundary";

// Kód z pozvánky (?kod=…) si zapamatujeme, uplatní se po přihlášení.
capturePromoFromUrl();

createRoot(document.getElementById("root")!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
