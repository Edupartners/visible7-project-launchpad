import type { EntryDiagnosis } from "@/lib/entryDiagnosis";

/**
 * Veřejná vstupní diagnostika: odpovědi vyplněné před registrací čekají v prohlížeči.
 * Po přihlášení je stránka /diagnostika převezme a uloží do projektu. Prohlížeč může úložiště
 * zakázat (anonymní okno), proto vše v try/catch a bez úložiště se jen nic nepřenese.
 */
const KEY = "v7_pending_entry";

export const savePendingEntry = (d: EntryDiagnosis) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* bez úložiště */
  }
};

export const readPendingEntry = (): EntryDiagnosis | null => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as EntryDiagnosis;
    return d && d.answers ? d : null;
  } catch {
    return null;
  }
};

/** Přečte čekající výsledek a smaže ho, aby se nepřenesl dvakrát. */
export const takePendingEntry = (): EntryDiagnosis | null => {
  const d = readPendingEntry();
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* bez úložiště */
  }
  return d;
};
