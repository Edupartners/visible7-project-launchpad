/**
 * Seniorní poradci VISIBLE7 – lektoři Edu Partners s vlastní praxí.
 * Zdroj: https://www.edu-partners.cz/o-nas/ a podklady od Michala Míčka; všichni souhlasí se zveřejněním.
 * Konzultace se zatím objednávají e-mailem přes Edu Partners (rezervace a platba přijdou později).
 */

export interface Advisor {
  id: string;
  name: string;
  /** Krátké zaměření pod jménem */
  focus: string;
  /** S čím umí poradit – jedna až dvě věty */
  bio: string;
  /** Fáze VISIBLE7, ve kterých ho aplikace nabízí */
  phases: number[];
  /** Marketingové kanály z fáze 5 (id z lib/marketingPlans.ts) */
  channels: string[];
  /** Fotka (z edu-partners.cz/o-nas); bez ní se zobrazí iniciály */
  photo?: string;
}

const EP = "https://www.edu-partners.cz/wp-content/uploads/";

export const CONSULTATION = {
  price: 1500,
  minutes: 45,
  label: "45 minut, orientačně 1 500 Kč",
  email: "michal.micek@edu-partners.cz",
};

export const ADVISORS: Advisor[] = [
  {
    id: "michal-micek",
    name: "Mgr. Michal Míček, LL.M.",
    photo: "/lektori/michal-micek.webp",
    focus: "Strategie, e-commerce a fintech",
    bio: "Autor metodiky VISIBLE7 MICEK® a zakladatel Edu Partners (od roku 2011), praxe v e-commerce a fintechu. Pomůže s modrým oceánem, byznys modelem a růstem.",
    phases: [1, 2, 3, 7],
    channels: [],
  },
  {
    id: "jakub-rak",
    name: "Jakub Rak, MBA",
    photo: "/poradci/jakub-rak.webp",
    focus: "Byznys case, finance a fintech",
    bio: "Spoluzakladatel Goodveri a company builder s více než 20 lety praxe ve finančních institucích, fintechu a startupech. Pomůže sestavit a zkontrolovat byznys case: ceny, marže, náklady, bod zvratu a potřebný kapitál.",
    phases: [3, 7],
    channels: [],
  },
  {
    id: "monika-vesela",
    name: "Monika Veselá",
    focus: "Základy podnikání a byznys plán",
    bio: "Bývalá top manažerka, která byla u zakládání Ericssonu. Učí základy podnikání, byznys plán a life hacking.",
    phases: [1, 2, 3, 6],
    channels: [],
  },
  {
    id: "jana-pincova",
    name: "Jana Pincová",
    photo: "/lektori/jana-pincova.webp",
    focus: "Účetnictví a finance e-commerce",
    bio: "Účetní s více než 15 lety praxe. Poradí s účetnictvím e-shopu, DPH při prodeji do zahraničí a nastavením financí.",
    phases: [3, 6],
    channels: [],
  },
  {
    id: "michaela-stancova",
    name: "Mgr. et Mgr. Michaela Stančová",
    focus: "Právo online podnikání a ochrana značky",
    bio: "Specialistka na ochranné známky, autorské právo a legislativu online projektů. Pomůže s názvem, značkou a podmínkami.",
    phases: [1, 4, 6],
    channels: [],
  },
  {
    id: "lukas-gvuzd",
    name: "Ing. Lukáš Gvuzď",
    photo: "/lektori/lukas-gvuzd.webp",
    focus: "PPC, SEO a webová analytika",
    bio: "Zkušenosti z velkých digitálních agentur a Mall.cz. Poradí s GA4, SEO, PPC a nastavením Shoptetu.",
    phases: [4, 5, 6],
    channels: ["google-ads", "sklik", "seo", "srovnavace"],
  },
  {
    id: "veronika-miklova",
    name: "Ing. Veronika Miklová",
    photo: "/lektori/veronika-miklova.webp",
    focus: "PPC kampaně",
    bio: "Přes 10 let v PPC a vlastní firma na výkonnostní marketing. Pomůže nastavit a řídit placené kampaně.",
    phases: [5],
    channels: ["google-ads", "sklik", "chatgpt-ads", "srovnavace"],
  },
  {
    id: "renata-dimitrov",
    name: "Mgr. Renata Dimitrov",
    photo: "/lektori/renata-dimitrov.webp",
    focus: "Reklama na Facebooku a Instagramu",
    bio: "Přes 10 let v reklamě na sociálních sítích a stovky kampaní. Naučí nastavit reklamu na Facebooku a Instagramu.",
    phases: [5],
    channels: ["meta"],
  },
  {
    id: "andrea-votrubova",
    name: "Mgr. Andrea Votrubová",
    photo: "/lektori/andrea-votrubova.webp",
    focus: "Copywriting, SEO a PR",
    bio: "Téměř 20 let v médiích a PR, mimo jiné jako novinářka MF Dnes a iDNES.cz. Naučí psát texty, které prodávají.",
    phases: [5],
    channels: ["seo", "influenceri", "linkedin"],
  },
  {
    id: "patrik-zapletal",
    name: "Patrik Zapletal",
    photo: "/lektori/patrik-zapletal.webp",
    focus: "Affiliate a výkonnostní kampaně",
    bio: "Přes 5 let v online marketingu pro agentury i na volné noze. Pomůže s affiliate programem a výkonnostními kampaněmi.",
    phases: [5],
    channels: ["google-ads", "katalogy"],
  },
  {
    id: "hana-antonova",
    name: "Hana Antonová",
    photo: "/lektori/hana-antonova.webp",
    focus: "Bannerová reklama a grafika pro web",
    bio: "Specialistka na online grafickou reklamu. Navrhne bannery a grafiku pro web.",
    phases: [5],
    channels: ["google-ads", "meta"],
  },
  {
    id: "terezie-onderkova",
    name: "Terezie Onderková",
    photo: "/lektori/terezie-onderkova.webp",
    focus: "Grafika a UX e-shopu, e-mail marketing",
    bio: "Grafička se zkušenostmi z UX a online marketingu. Poradí s designem e-shopu, e-mailingem a identitou značky.",
    phases: [4, 5],
    channels: ["email", "meta"],
  },
  {
    id: "simona-damkova",
    name: "Simona Damková",
    photo: "/lektori/simona-damkova.webp",
    focus: "Grafika, logo a web design",
    bio: "Grafička a ilustrátorka, specialistka na Adobe. Pomůže s logem, webdesignem a tiskovinami.",
    phases: [4],
    channels: [],
  },
  {
    id: "ivan-lidak",
    name: "Ivan Liďák",
    photo: `${EP}2026/05/ivan.png`,
    focus: "WordPress",
    bio: "Dlouholetý správce systémů a lektor WordPressu. Pomůže postavit a spravovat web na WordPressu.",
    phases: [4],
    channels: [],
  },
  {
    id: "honza-novak",
    name: "Bc. Honza Novák",
    photo: "/lektori/honza-novak.webp",
    focus: "Data, programování a AI",
    bio: "Webové technologie, Python, databáze a datová analytika. AI a data vysvětlí tak, aby jim rozuměl každý.",
    phases: [4, 6],
    channels: [],
  },
  {
    id: "tomas-chara",
    name: "Ing. Tomáš Chára",
    photo: "/lektori/tomas-chara.webp",
    focus: "Automatizace s AI",
    bio: "Ve Škoda Auto automatizuje rutinní práci pomocí AI. Ukáže, jak s AI ušetřit čas v podnikání.",
    phases: [7],
    channels: [],
  },
];

export const advisorsForPhase = (phase: number) => ADVISORS.filter((a) => a.phases.includes(phase));
export const advisorsForChannel = (channelId: string) => ADVISORS.filter((a) => a.channels.includes(channelId));

export const initials = (name: string) =>
  name
    .replace(/(Mgr\.|Ing\.|Bc\.|et|LL\.M\.|,)/g, "")
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** Odkaz na objednání konzultace e-mailem (do doby, než bude rezervace v aplikaci). */
export function consultationMailto(
  advisor: Advisor | null,
  context: { project?: string; topic?: string; lines?: string[] },
) {
  const body = [
    `Dobrý den,`,
    "",
    `mám zájem o konzultaci (${CONSULTATION.label}) ${advisor ? `s poradcem ${advisor.name}` : "se seniorním poradcem"}.`,
    context.topic ? `Téma: ${context.topic}` : "",
    context.project ? `Projekt ve VISIBLE7: ${context.project}` : "",
    ...(context.lines ?? []),
    "",
    "Děkuji.",
  ]
    .filter((l, i, arr) => l !== "" || arr[i - 1] !== "")
    .join("\n");
  return `mailto:${CONSULTATION.email}?subject=${encodeURIComponent(`VISIBLE7 – zájem o konzultaci${advisor ? `: ${advisor.name}` : ""}`)}&body=${encodeURIComponent(body)}`;
}
