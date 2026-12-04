import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Po přechodu na jinou stránku začne nová stránka nahoře.
 * Výjimky: tlačítko Zpět (prohlížeč vrátí původní místo) a odkaz na kotvu (#sekce).
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const nav = useNavigationType();

  useEffect(() => {
    if (nav === "POP") return;
    if (hash) {
      // Kotvu hledáme chvíli, obsah stránky se může ještě načítat.
      let tries = 0;
      const t = window.setInterval(() => {
        const el = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (el || ++tries > 20) {
          window.clearInterval(t);
          if (el) el.scrollIntoView();
          else window.scrollTo(0, 0);
        }
      }, 100);
      return () => window.clearInterval(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, nav]);

  return null;
}
