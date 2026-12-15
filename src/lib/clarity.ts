/**
 * Microsoft Clarity – záznamy pohybu a heatmapy.
 * Načte se jen se souhlasem s analytickými cookies, ne na testovacích stránkách (/t/…).
 * Všechen text na stránce je v nahrávkách skrytý (data-clarity-mask), vidět je jen pohyb a kliknutí.
 */
import { readConsent } from "@/lib/cookieConsent";

export const CLARITY_ID = "ztll879tdh";

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };
type W = Window & { clarity?: ClarityFn; V7_TEST_PAGE?: boolean };

let loaded = false;
let pendingUser: string | null = null;

function load() {
  const w = window as W;
  if (loaded || !CLARITY_ID || w.V7_TEST_PAGE || location.pathname.startsWith("/t/")) return;
  loaded = true;
  document.body.setAttribute("data-clarity-mask", "True");
  w.clarity =
    w.clarity ||
    (function (...args: unknown[]) {
      (w.clarity!.q = w.clarity!.q || []).push(args);
    } as ClarityFn);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
  document.head.appendChild(s);
  w.clarity("consent");
  if (pendingUser) w.clarity("identify", pendingUser);
}

/** Po startu aplikace a po každé změně souhlasu. */
export function applyClarityConsent(analytics = readConsent()?.analytics ?? false) {
  const w = window as W;
  if (analytics) load();
  else if (loaded) w.clarity?.("consent", false);
}

/** Přihlášený uživatel: v Clarity jde pak filtrovat nahrávky podle jeho ID (ne e-mailu). */
export function clarityUser(userId: string | null) {
  pendingUser = userId;
  if (loaded && userId) (window as W).clarity?.("identify", userId);
}
