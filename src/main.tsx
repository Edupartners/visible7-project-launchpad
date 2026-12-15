import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "@fontsource-variable/rethink-sans";
import "./index.css";
import { capturePromoFromUrl } from "./lib/promo";
import { AppErrorBoundary } from "./components/AppErrorBoundary";
import { applyClarityConsent } from "./lib/clarity";

// Kód z pozvánky (?kod=…) si zapamatujeme, uplatní se po přihlášení.
capturePromoFromUrl();
// Záznamy Clarity jen se souhlasem s analytickými cookies.
applyClarityConsent();

createRoot(document.getElementById("root")!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
