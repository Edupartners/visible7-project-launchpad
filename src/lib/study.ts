import type { ShopSettings } from "@/lib/shop";

/**
 * Studium Specialista internetového obchodu (Edu Partners): 20 online setkání s lektory, vlastní projekt,
 * závěrečný den v Praze se zkouškou profesní kvalifikace v ceně. Včetně členství VISIBLE7.
 * Cena: předem vždy 20 000 Kč. Průběžně 5 plateb: prvních 15 přihlášených 5 × 4 000 Kč, potom 5 × 5 000 Kč
 * (zápisné při přihlášce + platba za každý měsíc studia únor–květen; nejde o úvěr, každá platba je za daný měsíc).
 */
export const STUDY = {
  name: "Specialista internetového obchodu",
  sessions: 20,
  period: "únor–červen 2027",
  /** Pro texty: začátek a konec semestru */
  dates: "11. 2. – 15. 6. 2027",
  start: "2027-02-11",
  /** Platba celého semestru předem: vždy 20 000 Kč (1 000 Kč za setkání) */
  upfront: 20000,
  /** Průběžná platba: prvních 15 přihlášených 4 000 Kč, potom 5 000 Kč za platbu */
  earlyMonthly: 4000,
  monthly: 5000,
  earlySeats: 15,
  payments: 5,
};

export const STUDY_ITEMS = [
  `${STUDY.sessions} online setkání s lektory z praxe (únor–červen)`,
  "Vlastní projekt: web nebo e-shop, marketing a čísla",
  "Konzultace vašeho byznysu s lektory",
  "Závěrečný den v Praze (červen): obhajoba projektu a zkouška profesní kvalifikace",
  "Zkouška v ceně a k tomu vše z členství micek.academy. Když napoprvé neuspějete, opakujete zkoušku zdarma, dokud ji nesložíte (do konce roku 2027).",
];

/** Přihlášky do začátku studia. */
export const studyOpen = (now = new Date()) => now < new Date(`${STUDY.start}T17:00:00+01:00`);

/**
 * Aktuální nabídka podle nastavení v administraci (Prodej → zbývající místa za zvýhodněnou cenu).
 * Bez nastavení platí zvýhodněná cena se všemi 15 místy.
 */
export function studyOffer(shop: ShopSettings) {
  const left = Math.max(0, Math.min(STUDY.earlySeats, shop.study_early_left ?? STUDY.earlySeats));
  const early = left > 0;
  const monthly = early ? STUDY.earlyMonthly : STUDY.monthly;
  return { early, left, monthly, installmentsTotal: monthly * STUDY.payments, upfront: STUDY.upfront };
}

/** 1 místo, 2–4 místa, 5+ míst */
export const seatsLabel = (n: number) => `${n} ${n === 1 ? "místo" : n < 5 ? "místa" : "míst"}`;

/** Akreditovaná rekvalifikace přes Edu Partners (plná verze kurzu, možnost úhrady přes Úřad práce). */
export const REQUAL = {
  price: 49900,
  hours: 201,
  dates: "1. 2. – 19. 3. 2027",
  format: "Online s lektorem, max. 15 lidí v kurzu, možnost i prezenčně v Praze",
  sessions: 25,
  months: 2,
  code: "132 026 027 506",
  url: "https://www.edu-partners.cz/specialista-ka-internetoveho-obchodu2024-edition/",
  /** Přihláška přímo na portálu Úřadu práce */
  upUrl: "https://up.gov.cz/vyhledani-rekvalifikacniho-kurzu#/rekvalifikacni-kurz-detail/27266",
};
