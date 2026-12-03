import { Fragment, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Footer } from "@/components/layout/Footer";
import { ADVISORS, CONSULTATION } from "@/lib/advisors";
import { FREE_CONSULT_URL, kc, monthsLabel, perMonth, useShop } from "@/lib/shop";
import { SPECIALIST_TITLE } from "@/lib/certificates";
import { track } from "@/lib/track";
import { useLessonStats } from "@/lib/courses";
import { STUDY, studyOffer, studyOpen } from "@/lib/study";
import { StudySection } from "@/components/marketing/StudySection";
import { FearsSection } from "@/components/marketing/FearsSection";
import { FEARS } from "@/lib/fears";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { TrustBand } from "@/components/marketing/TrustBand";
import { MeetingPhotos } from "@/components/marketing/MeetingPhotos";
import { FeaturedCourses } from "@/components/marketing/FeaturedCourses";
import { EXAM_PRICES, NSK_QUALIFICATION } from "@/lib/qualification";
import {
  ArrowRight,
  Award,
  BarChart3,
  CalendarDays,
  Check,
  Layers,
  Lightbulb,
  Pause,
  Play,
  Rocket,
  Target,
  TrendingUp,
  Wrench,
} from "lucide-react";

interface LauncherPageProps {
  onAccessGranted: () => void;
}

type Tag = "AI" | "Video" | "Výpočet";

const GATES: { name: string; icon: typeof Target; does: string; get: string; tags: Tag[]; sample: string }[] = [
  {
    name: "Vize",
    icon: Target,
    does: "Najdete místo mezi levnou a prémiovou konkurencí.",
    get: "Křivka hodnoty a USP",
    tags: ["Video"],
    sample: "USP: e-shop za víkend bez programátora",
  },
  {
    name: "Ideace",
    icon: Lightbulb,
    does: "Celý byznys na jedné stránce. AI navrhne texty a ohodnotí je.",
    get: "Lean Canvas a typ byznysu",
    tags: ["AI"],
    sample: "AI: typ byznysu – e-shop",
  },
  {
    name: "Strategie a čísla",
    icon: TrendingUp,
    does: "Příjmy, náklady a marketing na 24 měsíců. AI odhadne obvyklá čísla.",
    get: "Potřebný kapitál, bod zvratu, PNO",
    tags: ["AI", "Výpočet"],
    sample: "Bod zvratu: 6. měsíc",
  },
  {
    name: "Implementace",
    icon: Wrench,
    does: "Postup a nástroje pro váš typ byznysu: web, e-shop, kurz, předplatné…",
    get: "Plán tvorby krok za krokem",
    tags: ["Video"],
    sample: "Video: jak spustit e-shop",
  },
  {
    name: "Budování poptávky",
    icon: BarChart3,
    does: "Kanály seřazené podle toho, kde váš zákazník opravdu nakupuje.",
    get: "Ověřené kanály a rozpočet",
    tags: ["Video", "Výpočet"],
    sample: "Meta Ads: doporučeno",
  },
  {
    name: "Launch",
    icon: Rocket,
    does: "Spustíte hotový základ, ne dokonalý projekt, a měříte, co funguje.",
    get: "Spuštěný projekt a ukazatele",
    tags: ["Video"],
    sample: "První zákazník",
  },
  {
    name: "Expanze",
    icon: Layers,
    does: "Když projekt běží: automatizace, tým a další trhy.",
    get: "Plán růstu",
    tags: ["Výpočet"],
    sample: "Osvědčení VISIBLE7 Gold",
  },
];

const STEPS = [
  {
    title: "Zjistěte, co už umíte",
    meta: "zdarma",
    text: "Za 4 minuty uvidíte, na co máte talent a co se ke startu doučíte.",
  },
  { title: "Čísla, která sedí", meta: "v členství", text: "Tržby, náklady, daně a bod zvratu spočítané za vás." },
  { title: "Hotový plán", meta: "PRICE", text: "Sedm fází od vize po škálování, s videi, AI a poradci." },
];

const FAQ = [
  [
    "Je vstupní diagnostika opravdu zdarma?",
    "Ano. Stačí registrace e-mailem, platební kartu nezadáváte. Brány, e-learning a semináře jsou v členství.",
  ],
  [
    "Udělá AI projekt za mě?",
    "Ne. Projekt vyplňujete vy, krok za krokem, a tím se to naučíte. AI vám pomůže s formulací a lektoři a poradci s tím, co nepůjde. Ke startu obvykle stačí méně, než si myslíte.",
  ],
  [
    "Musím umět programovat nebo rozumět technice?",
    "Ne. Web nebo e-shop postavíte v hotovém nástroji, většinu technické práce udělá AI a na zbytek máte video, kde je vidět každé kliknutí.",
  ],
  [
    "Potřebuji na začátek hodně peněz?",
    "Ne. Začíná se tím, kolik si můžete dovolit ztratit. Aplikace spočítá, kolik opravdu potřebujete, a nejdřív ověříte zájem, teprve potom investujete.",
  ],
  [
    "Bojím se, že něco porušíme a přijde pokuta.",
    "Základní povinnosti (živnost, obchodní podmínky, GDPR) projdete krok za krokem a s poradcem, který se tomu věnuje každý den.",
  ],
  [
    "Prodávám službu, ne produkt. Hodí se to i pro mě?",
    "Ano. I službu jde zabalit do produktu s jasným rozsahem a cenou. Pak se dá propagovat a prodat. Funguje to i pro kamenné podniky, které chtějí přidat online prodej.",
  ],
  [
    "Co když ještě nemám nápad?",
    "Začněte bránou 1. Strategie modrého oceánu je přesně nástroj na to, jak najít místo, kde nebudete jen další z mnoha.",
  ],
  [
    "Neukradne mi někdo nápad?",
    "Projekt vidíte jen vy. Obsah projektů nečteme ani nepoužíváme, s výjimkou podpory, o kterou sami požádáte. Poradci zachovávají mlčenlivost a projekt i celý účet můžete kdykoli smazat. Podrobně na stránce Váš nápad a data.",
  ],
  [
    "Jak pracuje AI s mými daty?",
    "AI se spustí jen na vaše kliknutí a dostane jen údaje z projektu, bez jména a e-mailu. Poskytovatel AI je podle smluvních podmínek nepoužívá k trénování modelů. Databáze je v EU, AI text zpracuje v USA se standardními smluvními doložkami.",
  ],
  [
    "Co jsou živé semináře?",
    "Jednou měsíčně 90 minut online s lektory Edu Partners: AI, SEO, reklama, WordPress, affiliate a další. Výklad, práce na projektech účastníků a otázky. Jsou součástí členství, záznamy najdete v aplikaci.",
  ],
  [
    "Co mi osvědčení dá?",
    "Za každou bránu dostanete osvědčení VISIBLE7 s ověřovacím kódem. Kdo chce doklad uznaný státem, může na konci složit zkoušku profesní kvalifikace Specialista internetového obchodu (66-043-N) podle zákona č. 179/2006 Sb. Osvědčení o profesní kvalifikaci platí v celé ČR a hodí se při hledání práce, změně kariéry i jako doklad pro klienty.",
  ],
  [
    "Kolik stojí zkouška profesní kvalifikace?",
    "Zkouška je nepovinná a platí se zvlášť: 5 000 Kč, pro členy VISIBLE7 3 500 Kč. Ve studiu Specialista internetového obchodu je zkouška v ceně. Jeden den přípravy se zkouškou stojí 8 000 Kč. Ceny jsou včetně DPH. Zkoušku pořádá Edu Partners jako autorizovaná osoba (autorizující orgán: Ministerstvo průmyslu a obchodu).",
  ],
  ["Obnovuje se předplatné samo?", "Ne. Platíte jednorázově za zvolené období. Po jeho skončení vaše data zůstanou."],
  [
    "Mohu mít víc projektů?",
    "Členství je na jeden vlastní projekt. Projekt si vyberete na začátku a provedete ho všemi branami.",
  ],
  ...FEARS.map((f) => [f.faq, f.answer]),
];

/** Kontrolní body mezi branami (volně podle modelu Stage-Gate R. G. Coopera). */
const CHECKPOINTS = [
  "Má nápad místo na trhu?",
  "Dává byznys model smysl?",
  "Vyplatí se to?",
  "Je hotový základ?",
  "Je ověřená poptávka?",
  "Prodává to?",
];

const TAG_STYLE: Record<Tag, string> = {
  AI: "bg-violet-100 text-violet-800",
  Video: "bg-sky-100 text-sky-800",
  Výpočet: "bg-emerald-100 text-emerald-800",
};

/** Úvodní video s Michalem. Dokud není natočené, ukazujeme fotku a štítek „připravujeme“. */
const HERO_VIDEO_EMBED = "";

const HeroVideo = ({ photo }: { photo?: string }) => {
  const [playing, setPlaying] = useState(false);
  if (playing && HERO_VIDEO_EMBED)
    return (
      <div className="aspect-video w-full overflow-hidden rounded-3xl bg-black">
        <iframe
          src={`${HERO_VIDEO_EMBED}?autoplay=1`}
          title="Jak VISIBLE7 funguje"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    );
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-primary shadow-[0_40px_80px_-40px_hsl(160_61%_15%/0.6)] sm:aspect-[16/8]">
      {photo && (
        <img
          src={photo}
          alt="Michal Míček, autor metodiky VISIBLE7 MICEK®"
          className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 flex justify-center p-4 sm:p-7">
        <button
          type="button"
          disabled={!HERO_VIDEO_EMBED}
          onClick={() => {
            setPlaying(true);
            track("hero_video_play", {});
          }}
          className="flex min-h-11 items-center gap-3 rounded-full bg-[hsl(160_61%_10%/0.88)] py-2 pl-2 pr-5 text-left text-sm text-white backdrop-blur transition-colors hover:bg-[hsl(160_61%_10%)] disabled:cursor-default sm:text-base"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-leaf-500">
            <Play className="h-4 w-4 fill-white text-white" aria-hidden="true" />
          </span>
          <span>
            <strong className="font-semibold">Michal ukazuje, jak VISIBLE7 funguje</strong>
            <span className="ml-2 text-white/70">{HERO_VIDEO_EMBED ? "~2 min" : "video připravujeme"}</span>
          </span>
        </button>
      </div>
    </div>
  );
};

/** Krátké video o micek.academy: hraje samo, ztlumeně a dokola. Kdo má omezené animace, spustí ho sám. */
const PromoVideo = () => {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  // Na mobilu verze na výšku s většími nápisy.
  const [mobile] = useState(() => window.matchMedia?.("(max-width: 639px)").matches ?? false);
  const src = mobile ? "/video/micek-academy-mobil" : "/video/micek-academy";
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      setPaused(true);
    }
  }, []);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPaused(false);
      track("promo_video_play", {});
    } else {
      v.pause();
      setPaused(true);
    }
  };
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border bg-[#f4f1ea] shadow-[0_40px_80px_-40px_hsl(160_61%_15%/0.45)]">
      <video
        ref={ref}
        src={`${src}.mp4`}
        poster={`${src}.webp`}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className={`block w-full ${mobile ? "aspect-[4/5]" : "aspect-video"}`}
        aria-label="Video: skuteční lidé a projekty, státem uznaná kvalifikace Specialista internetového obchodu, 7 bran, web a e-shop s AI, mentoři z praxe, micek.academy."
      />
      <button
        type="button"
        onClick={toggle}
        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(160_61%_10%/0.8)] text-white hover:bg-[hsl(160_61%_10%)]"
        aria-label={paused ? "Přehrát video" : "Zastavit video"}
      >
        {paused ? (
          <Play className="h-4 w-4 fill-white" aria-hidden="true" />
        ) : (
          <Pause className="h-4 w-4 fill-white" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};

const Cta = ({
  onClick,
  children,
  light = false,
}: {
  onClick: () => void;
  children: React.ReactNode;
  light?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    // Lichoběžník jako uvnitř aplikace (tlačítko „Otevřít bránu“): signální limetková s tmavým textem.
    className={`v7-trap-btn v7-phi-lg inline-flex h-14 items-center justify-center gap-2 pl-7 pr-12 text-base font-bold text-signal-foreground focus:outline-none focus-visible:ring-4 ${
      light ? "focus-visible:ring-signal/60" : "focus-visible:ring-primary/40"
    }`}
  >
    {children}
    <ArrowRight className="h-5 w-5" aria-hidden="true" />
  </button>
);

/** Rozcestník pod hero: každý začíná jinde. */
const PATHS: {
  pill: string;
  title: string;
  text: string;
  cta: string;
  to?: string;
  href?: string;
  highlight?: boolean;
  top?: boolean;
  note?: string;
  bullets?: string[];
  lead?: string;
}[] = [
  {
    pill: "Semestrální studium",
    title: "Chci se stát specialistou internetového obchodu.",
    lead: "Nejkomplexnější kurz online byznysu v ČR zakončený státem uznanou profesní kvalifikací.",
    text: `${STUDY.sessions} online setkání s lektory, vlastní projekt a osvědčení o profesní kvalifikaci ${NSK_QUALIFICATION.code}.`,
    note: `Termín: ${STUDY.dates}`,
    bullets: [
      `Zkouška profesní kvalifikace ${NSK_QUALIFICATION.code} v ceně`,
      `${STUDY.sessions} online setkání s lektory`,
      "Vlastní projekt s konzultacemi",
      "E-learning a celé VISIBLE7",
    ],
    cta: "Zobrazit studium",
    href: "#studium",
    top: true,
  },
  {
    pill: "Nejčastější start",
    title: "Mám podnikatelský nápad.",
    text: "Chci zjistit, jestli o něj bude zájem, co bude stát a jestli se vyplatí ho rozvíjet.",
    cta: "Začít ověřením nápadu",
    note: "Začít můžete kdykoli",
    highlight: true,
  },
  {
    pill: "Hledám směr",
    title: "Chci podnikat, ale nevím v čem.",
    text: "Chci najít příležitost, která dává smysl vzhledem k mým zkušenostem, možnostem a času.",
    cta: "Prohlédnout první dvě brány",
    note: "Začít můžete kdykoli",
    to: "/zacit-podnikat",
  },
  {
    pill: "Chci se posunout",
    title: "Už podnikám. Chci zákazníky online.",
    text: "Potřebuji pochopit, jak postavit web nebo e-shop a lépe zvládat marketing.",
    cta: "Co se mohu naučit",
    note: "Začít můžete kdykoli",
    to: "/uz-podnikam",
  },
];

const VERBS = ["Vymyslete.", "Naučte se.", "Zkonzultujte.", "Vydělávejte."];

export const LauncherPage = ({ onAccessGranted }: LauncherPageProps) => {
  const shop = useShop();
  const author = ADVISORS.find((a) => a.name.includes("Míček"));
  const navigate = useNavigate();
  const { lessons } = useLessonStats();
  // Odkaz /#jak z jiné stránky: po načtení posunout na sekci.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 200);
    return () => clearTimeout(t);
  }, []);
  const photos = ADVISORS.filter((a) => a.photo).slice(0, 8);
  // Úvodní stránka má o kousek větší písmo než aplikace (18 px místo 17 px), vše v rem se zvětší úměrně.
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.fontSize;
    html.style.fontSize = "112.5%";
    return () => {
      html.style.fontSize = prev;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Link
        to="/studium"
        className="flex items-center justify-center gap-2 bg-primary px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-primary/90"
      >
        <Award className="hidden h-4 w-4 shrink-0 text-leaf-300 sm:block" aria-hidden="true" />
        <span>
          Staňte se specialistou e-commerce · <span className="whitespace-nowrap">NSK {NSK_QUALIFICATION.code}</span>
          <span className="hidden sm:inline"> · start studia v únoru 2027</span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
      <PublicHeader onStart={onAccessGranted} />

      <main id="top">
        {/* Hero: na střed, důvěra nahoře, pod ním velké video s Michalem */}
        <section className="bg-muted/50 px-4 pb-10 pt-6 sm:px-8 sm:pt-10 md:pb-14">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left">
              <p className="hidden items-center gap-2 rounded-full border border-border bg-background px-4 py-1.5 text-sm font-semibold text-primary sm:inline-flex">
                <Award className="h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                <span>Edu Partners · vzděláváme od roku 2011</span>
              </p>
              <h1 className="text-[2.05rem] sm:mt-7 font-extrabold leading-[1.1] tracking-[-0.03em] min-[400px]:text-[2.35rem] sm:text-5xl lg:text-[2.85rem] xl:text-[3.2rem]">
                Staňte se specialistou na&nbsp;online byznys
              </h1>
              <ul className="mx-auto mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-base sm:mt-6 sm:w-fit sm:gap-x-5 sm:gap-y-2 font-semibold text-foreground sm:flex-row sm:flex-wrap sm:justify-center sm:text-lg lg:mx-0 lg:justify-start lg:gap-x-4">
                {["Kompletní program", "S mentory", "Na vlastním projektu"].map((t) => (
                  <li key={t} className="inline-flex items-center gap-2">
                    <Check className="h-5 w-5 shrink-0 text-leaf-600" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[0.95rem] text-muted-foreground sm:mt-5 sm:text-base">
                Zakončeno profesní kvalifikací{" "}
                <span className="box-decoration-clone bg-[linear-gradient(transparent_58%,hsl(var(--signal))_58%,hsl(var(--signal))_92%,transparent_92%)] px-[0.15em] font-semibold text-primary sm:whitespace-nowrap">
                  Specialista internetového obchodu
                </span>
              </p>
              <div className="mt-6 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:items-center lg:justify-start">
                <Cta
                  onClick={() => {
                    track("hero_idea_test_click", {});
                    onAccessGranted();
                  }}
                >
                  Zjistěte, co už umíte
                </Cta>
                <a
                  href="#uvnitr"
                  className="v7-phi-out inline-flex h-14 items-center justify-center gap-2 border-2 border-primary px-6 text-base font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
                >
                  Jak to funguje
                  <Play className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
              <Link
                to="/studium"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
              >
                <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
                Semestrální studium {STUDY.dates}
              </Link>
            </div>
            <div className="w-full">
              <PromoVideo />
            </div>
          </div>
        </section>

        <TrustBand />

        <section className="bg-muted/50 px-4 pb-16 pt-12 sm:px-8 md:pb-24">
          {/* Čtvrtletní setkání: prezentace projektů */}
          <div
            id="setkani"
            className="mx-auto grid max-w-3xl scroll-mt-24 gap-5 rounded-3xl border-2 border-signal bg-card p-4 text-left sm:p-6 md:grid-cols-[15rem_1fr] md:items-center"
          >
            <MeetingPhotos />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-leaf-700">Každé čtvrtletí naživo</p>
              <p className="mt-2 text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">
                Prezentace projektů a diskuse
              </p>
              <p className="mt-2 hidden text-muted-foreground sm:block">
                Ukážete, kam se váš projekt posunul, a společně ho probereme s mentorem i ostatními studenty.
              </p>
              <p className="mt-3 rounded-xl bg-primary px-4 py-2.5 text-sm text-white sm:hidden">
                <b className="text-signal">Nulté setkání:</b> čt 7.&nbsp;1.&nbsp;2027, 17–20&nbsp;h, Podolská 50
              </p>
              <div className="mt-4 hidden rounded-xl bg-primary px-4 py-3 text-white sm:block">
                <p className="text-xs font-semibold text-signal">Nulté setkání</p>
                <p className="font-bold">čt 7.&nbsp;1.&nbsp;2027, 17–20&nbsp;h</p>
                <p className="text-sm text-white/80">Podolská 50, Praha&nbsp;4</p>
              </div>
              <p className="mt-3 text-sm font-semibold">
                Pro studenty a absolventy kurzu Specialista internetového obchodu. Pozvánku dostanete e-mailem.
              </p>
            </div>
          </div>
          <div id="video" className="mx-auto mt-12 max-w-3xl scroll-mt-24">
            <HeroVideo photo={author?.photo} />
          </div>
        </section>

        {/* Rozcestník: každý začíná jinde */}
        <section id="cesty" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-8 md:py-24 lg:px-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Každý začíná jinde.
              <br />
              Vyberte cestu pro sebe.
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Nemusíte mít zkušenosti s marketingem, weby ani finančním plánováním. Důležité je vědět, co právě
              potřebujete.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {PATHS.map((p) => {
              const inner = (
                <>
                  <span className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold uppercase tracking-[0.12em] ${
                        p.top || p.highlight ? "text-leaf-700" : "text-muted-foreground"
                      }`}
                    >
                      {p.pill}
                    </span>
                    {p.top && (
                      <span className="v7-para-sm bg-signal px-2.5 py-0.5 text-xs font-extrabold text-signal-foreground">
                        TOP
                      </span>
                    )}
                  </span>
                  <h3 className="mt-5 text-xl font-bold tracking-tight">{p.title}</h3>
                  {p.lead && <p className="mt-2 font-semibold text-leaf-700">{p.lead}</p>}
                  {p.bullets ? (
                    <ul className="mt-4 flex-1 space-y-2.5">
                      {p.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5 text-[15px] font-medium leading-snug">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-signal text-signal-foreground">
                            <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden="true" />
                          </span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 flex-1 text-muted-foreground">{p.text}</p>
                  )}
                  {p.note && (
                    <p
                      className={`mt-4 flex items-center gap-2 text-sm font-semibold ${p.top ? "text-leaf-700" : "text-muted-foreground"}`}
                    >
                      <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" /> {p.note}
                    </p>
                  )}
                  <span className="mt-6 inline-flex items-center gap-2 font-semibold text-primary group-hover:underline group-hover:underline-offset-4">
                    {p.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </>
              );
              const cls = `group flex h-full flex-col rounded-2xl p-6 text-left transition-colors ${
                p.top
                  ? "border-[3px] border-signal bg-leaf-50 shadow-[0_12px_40px_-12px_rgba(52,132,90,0.35)]"
                  : p.highlight
                    ? "border border-leaf-300 bg-leaf-50 hover:border-leaf-500"
                    : "border border-border bg-background hover:border-primary/40"
              }`;
              return p.href ? (
                <a
                  key={p.title}
                  href={p.href}
                  className={cls}
                  onClick={(e) => {
                    track("landing_path_click", { path: p.pill });
                    const el = document.getElementById(p.href!.slice(1));
                    if (el) {
                      e.preventDefault();
                      el.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                >
                  {inner}
                </a>
              ) : p.to ? (
                <Link
                  key={p.title}
                  to={p.to}
                  className={cls}
                  onClick={() => track("landing_path_click", { path: p.pill })}
                >
                  {inner}
                </Link>
              ) : (
                <button
                  key={p.title}
                  type="button"
                  className={cls}
                  onClick={() => {
                    track("landing_path_click", { path: p.pill });
                    onAccessGranted();
                  }}
                >
                  {inner}
                </button>
              );
            })}
          </div>
        </section>

        {/* Poradci */}
        <section id="poradci" className="scroll-mt-20 px-3 py-2 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[2rem] bg-muted/50 py-20 md:py-24">
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-8 lg:px-12 md:grid-cols-[1fr_1.1fr]">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.08em] text-leaf-700">Lektoři a poradci</p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Učí vás profíci z praxe. Nejste v tom sami.
                </h2>
                <p className="mt-4 text-lg text-muted-foreground">
                  {ADVISORS.length} lektorů a poradců z praxe, kteří vlastní byznys sami rozjeli: marketing, finance,
                  právo, e-shopy i AI. Ve studiu s lektory se s nimi potkáte na {STUDY.sessions} setkáních. A když se
                  zaseknete, domluvíte si konzultaci: {CONSULTATION.minutes} minut, orientačně{" "}
                  {CONSULTATION.price.toLocaleString("cs-CZ")} Kč.
                </p>
                <Link
                  to="/lektori"
                  className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-primary px-5 py-2 font-semibold text-primary hover:bg-primary hover:text-white"
                >
                  Poznejte lektory <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <ul className="grid grid-cols-4 gap-x-2 gap-y-3 sm:gap-3" aria-label="Seniorní poradci">
                {photos.map((a) => (
                  <li key={a.id} className="min-w-0">
                    <img
                      src={a.photo}
                      alt=""
                      loading="lazy"
                      className="aspect-square w-full rounded-2xl bg-muted object-cover object-top"
                    />
                    <p className="mt-1.5 line-clamp-2 text-[11px] font-semibold leading-tight sm:truncate sm:text-xs">
                      {a.name.replace(/^(Mgr\.|Ing\.|Bc\.)( et Mgr\.)?\s/, "")}
                    </p>
                    <p className="hidden truncate text-xs text-muted-foreground sm:block">{a.focus}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Jak to funguje */}
        <section id="uvnitr" className="scroll-mt-20 px-3 py-2 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[2rem] bg-muted/50">
            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:px-12">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Jak to funguje</h2>
              <ol className="mt-6 grid gap-4 md:grid-cols-3">
                {STEPS.map((st, i) => (
                  <li key={st.title} className="flex gap-4 rounded-2xl bg-background p-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-white">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-bold">{st.title}</p>
                      <p className="text-sm font-semibold text-leaf-700">
                        {st.meta === "PRICE" ? kc(shop.price) : st.meta}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">{st.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-6 border-t border-border pt-5 text-sm text-muted-foreground">
                Od tvůrců kurzů Edu Partners: přes 1 000 absolventů kurzů podnikání, vzděláváme od roku 2011, akreditace
                MŠMT pro rekvalifikace a autorizace MPO pro zkoušku profesní kvalifikace. Metodika vyrostla z kurzů, ne
                od stolu.
              </p>
            </div>
          </div>
        </section>

        <FeaturedCourses />

        <StudySection />

        {/* Proces: 7 bran */}
        <section id="jak" className="scroll-mt-20 px-3 py-2 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[2rem] bg-primary py-12 text-white md:py-14">
            <div className="mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Máme systém: sedm bran od nápadu po růst
                  </h2>
                  <p className="mt-3 text-white/70">
                    Projekty nejčastěji krachují na chybějících dovednostech, marketingu a mylné představě o číslech.
                    Proto jdete krok za krokem a mezi branami je vždy kontrolní otázka: dál jdete, až když na ni umíte
                    odpovědět.
                  </p>
                </div>
                <ul className="flex gap-2 text-sm" aria-label="Legenda">
                  {(Object.keys(TAG_STYLE) as Tag[]).map((t) => (
                    <li key={t} className={`rounded-full px-3 py-1 font-semibold ${TAG_STYLE[t]}`}>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <ol className="relative mt-6 grid gap-y-3 lg:grid-cols-7 lg:gap-x-3 lg:pt-12">
                <span
                  className="absolute left-[1.375rem] top-6 bottom-6 w-0.5 bg-gradient-to-b from-leaf-400 to-white/25 lg:left-[7%] lg:right-[7%] lg:top-[4.375rem] lg:bottom-auto lg:h-0.5 lg:w-auto lg:bg-gradient-to-r"
                  aria-hidden="true"
                />
                {CHECKPOINTS.map((q, i) => (
                  <Fragment key={q}>
                    <span
                      className="pointer-events-none absolute top-[3rem] hidden w-28 -translate-x-1/2 -translate-y-full pb-1.5 text-center text-[11px] font-semibold leading-tight text-leaf-200 lg:block"
                      style={{ left: `${((i + 1) / 7) * 100}%` }}
                      aria-hidden="true"
                    >
                      {q}
                    </span>
                    <span
                      className="pointer-events-none absolute top-[4.375rem] z-10 hidden h-4 w-4 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[3px] border-2 border-leaf-300 bg-primary lg:block"
                      style={{ left: `${((i + 1) / 7) * 100}%` }}
                      aria-hidden="true"
                    />
                  </Fragment>
                ))}
                {GATES.map((g, i) => (
                  <li key={g.name} className="relative flex gap-4 lg:flex-col lg:items-center lg:gap-0 lg:text-center">
                    <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-leaf-500 text-lg font-extrabold shadow-[0_0_0_5px_hsl(var(--primary))]">
                      {i + 1}
                    </span>
                    <div className="lg:mt-4">
                      <h3 className="font-bold leading-tight lg:text-lg">{g.name}</h3>
                      <p className="mt-1 text-sm text-white/65">
                        <Check className="mr-1 inline h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                        {g.get}
                      </p>
                      <div className="mt-2 flex gap-1 lg:justify-center">
                        {g.tags.map((t) => (
                          <span
                            key={t}
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${TAG_STYLE[t]}`}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      {i < 6 && (
                        <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-leaf-200 lg:hidden">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rotate-45 rounded-[2px] border-2 border-leaf-300"
                            aria-hidden="true"
                          />
                          Kontrola: {CHECKPOINTS[i]}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-6 grid gap-3 text-sm font-semibold lg:grid-cols-7 lg:gap-x-3">
                <p className="flex items-center justify-center gap-2 rounded-full bg-leaf-500 px-4 py-2 lg:col-span-5">
                  <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Brány 1–5: příprava na profesní kvalifikaci Specialista internetového obchodu
                </p>
                <p className="flex items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/25 lg:col-span-2">
                  <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Brány 6–7: VISIBLE7 Gold
                </p>
              </div>
            </div>
          </div>
        </section>

        <FearsSection from="landing" />

        {/* Absolventi: odpověď na nejčastější otázku „pomohlo to někomu?“ */}
        <section id="absolventi" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-16 sm:px-8 md:pt-20 lg:px-12">
          <div className="grid gap-8 rounded-3xl border-2 border-signal bg-card p-5 sm:p-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.08em] text-leaf-700">Pomohlo to někomu?</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ptáme se absolventů i po roce.
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Přišli pro jednu dovednost. Odešli s vlastním projektem nebo s novou prací.
              </p>
              <Link
                to="/pribeh-metodiky#absolventi"
                className="mt-6 inline-flex items-center gap-2 font-bold text-primary underline-offset-4 hover:underline"
              >
                Příběhy absolventů <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="space-y-3">
              {[
                [
                  "julie",
                  "Julie",
                  "Postavila na WordPressu tržiště pro africkou zemi, kde nic takového nebylo. Funguje dodnes.",
                ],
                ["beata", "Beata", "Našla svůj obor a začala pracovat v Alze jako copywriterka."],
                ["sylva", "Sylva", "Z doktorandky japanologie copywriterka, která se tím živí."],
              ].map(([id, name, t]) => (
                <li
                  key={id}
                  className="grid grid-cols-[3rem_1fr] items-center gap-x-3 gap-y-2 rounded-2xl bg-muted/50 p-4 leading-relaxed sm:grid-cols-[3.5rem_1fr] sm:gap-x-4"
                >
                  <img
                    src={`/absolventi/${id}.webp`}
                    alt={`${name}, absolventka kurzu`}
                    className="h-12 w-12 rounded-full object-cover sm:row-span-2 sm:h-14 sm:w-14"
                    loading="lazy"
                  />
                  <b className="sm:self-end">{name}</b>
                  <span className="col-span-2 sm:col-span-1 sm:col-start-2 sm:self-start">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Ceník – krátce, celý ceník je na /cenik */}
        <section id="cenik" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-8 lg:px-12 md:py-28">
          <div className="grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Celá cesta na rok za {kc(shop.price)}.
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Členství odemkne všech 7 bran, e-learning, jeden vlastní projekt a 4 vybrané živé semináře. Platíte
                jednou na {monthsLabel(shop.months)}, nic se samo neobnovuje. Vstupní diagnostiku si vyzkoušíte zdarma.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                <Cta onClick={() => navigate("/cenik")}>Zobrazit ceník</Cta>
                <button
                  type="button"
                  onClick={onAccessGranted}
                  className="px-2 text-left font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Vstupní diagnostika zdarma
                </button>
              </div>
            </div>
            <dl className="divide-y divide-border rounded-2xl border border-border">
              {[
                [
                  `Členství na ${monthsLabel(shop.months)}: 7 bran, e-learning, 1 projekt, 4 vybrané semináře`,
                  `${kc(shop.price)}`,
                ],
              ].map(([name, price]) => (
                <div key={name} className="flex items-baseline justify-between gap-4 px-5 py-4">
                  <dt className="font-semibold">{name}</dt>
                  <dd className="whitespace-nowrap text-xl font-extrabold tracking-tight">{price}</dd>
                </div>
              ))}
              {studyOpen() && (
                <div className="flex items-baseline justify-between gap-4 px-5 py-4">
                  <dt className="min-w-0">
                    <a href="#studium" className="block font-semibold hover:text-primary">
                      Studium {STUDY.name}: {STUDY.sessions} setkání s lektory, zkouška a členství
                    </a>
                    <span className="block text-sm text-muted-foreground">
                      {STUDY.period}. Předem, nebo průběžně {STUDY.payments} × {kc(studyOffer(shop).monthly)}
                      {studyOffer(shop).early ? ` (prvních ${STUDY.earlySeats} přihlášených)` : ""}.
                    </span>
                  </dt>
                  <dd className="whitespace-nowrap text-xl font-extrabold tracking-tight">{kc(STUDY.upfront)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-4 px-5 py-4">
                <dt className="min-w-0">
                  <span className="block font-semibold">Zkouška profesní kvalifikace (nepovinná)</span>
                  <span className="block text-sm text-muted-foreground">
                    Cena pro členy. Běžně {kc(EXAM_PRICES.regular)}, s jednodenní přípravou {kc(EXAM_PRICES.withPrep)}.
                  </span>
                </dt>
                <dd className="whitespace-nowrap text-xl font-extrabold tracking-tight">{kc(EXAM_PRICES.member)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 bg-leaf-50 px-5 py-4">
                <dt className="min-w-0">
                  <span className="block font-semibold">Úvodní konzultace s expertem, 20 minut</span>
                  <span className="block text-sm text-muted-foreground">
                    Online videohovor bez závazku: projdeme váš nápad a doporučíme, kterou cestou jít.{" "}
                    <a
                      href={FREE_CONSULT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => track("free_consult_click", { from: "landing_cenik" })}
                      className="font-semibold text-leaf-700 underline-offset-4 hover:underline"
                    >
                      Vybrat termín
                    </a>
                  </span>
                </dt>
                <dd className="whitespace-nowrap text-xl font-extrabold tracking-tight text-leaf-700">Zdarma</dd>
              </div>
              <div className="space-y-1 px-5 py-3 text-sm text-muted-foreground">
                <p>vychází na {perMonth(shop)} měsíčně, včetně DPH</p>
                <p>Další konzultace se seniorními poradci nejsou součástí členství, platí se zvlášť.</p>
              </div>
            </dl>
          </div>
        </section>

        {/* Otázky */}
        <section className="scroll-mt-20 px-3 py-2 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[2rem] bg-muted/50 py-20 md:py-24">
            <div className="mx-auto max-w-3xl px-4 sm:px-8 lg:px-12">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Časté otázky</h2>
              <div className="mt-10 divide-y divide-border border-y border-border">
                {FAQ.map(([q, a]) => (
                  <details key={q} className="group py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                      {q}
                      <span className="text-2xl font-normal text-muted-foreground transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-muted-foreground">{a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Závěr */}
        <section className="scroll-mt-20 px-3 py-2 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[2rem] bg-primary text-white">
            <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-8 lg:px-12 md:py-28">
              <p className="text-lg text-white/60">Fortuna audaces iuvat</p>
              <h2 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
                Štěstí přeje odvážným. A připraveným.
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-xl leading-relaxed text-white/90 sm:text-2xl">
                Vy máte sílu budovat. My máme systém: {STUDY.sessions} setkání se seniorními poradci, e-learning,
                vlastní projekt, osvědčení.
              </p>
              <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">
                Za 4 minuty zjistíte, co už umíte a co vám chybí ke startu. Zdarma.
              </p>
              <div className="mt-10">
                <Cta onClick={onAccessGranted} light>
                  Zjistěte, co už umíte
                </Cta>
              </div>
              <p className="mt-6 text-sm text-white/50">
                Už máte účet?{" "}
                <Link to="/home" className="font-semibold text-white underline-offset-4 hover:underline">
                  Přihlaste se
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer variant="full" />
    </div>
  );
};
