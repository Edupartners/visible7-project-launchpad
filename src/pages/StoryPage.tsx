import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  Eye,
  Megaphone,
  Rocket,
  Store,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { ADVISORS } from "@/lib/advisors";
import { GATE_NAMES } from "@/lib/certificates";
import { track } from "@/lib/track";

/** Čtyři typy lidí, kteří chodí do kurzu Specialista internetového obchodu. */
const TYPES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Eye, title: "Chci se rozkoukat", text: "Zajímá mě, jak online byznys funguje, a hledám, co mi sedne." },
  {
    icon: Briefcase,
    title: "Hledám práci",
    text: "Chci se uplatnit v e-commerce a potřebuji vědět, na co se zaměřit.",
  },
  {
    icon: Rocket,
    title: "Chci postavit vlastní projekt",
    text: "Mám nápad nebo ho hledám a chci ho dotáhnout do prodeje.",
  },
  {
    icon: Store,
    title: "Už podnikám",
    text: "Říkám jim Chuckové Norrisové. Byznys jim běží, chtějí online a ptají se, kdy najímat lidi a kolik to stojí.",
  },
];

/** Tři místa, kde se projekty nejčastěji lámou. */
const BREAKS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Wrench,
    title: "Chybějící dovednosti",
    text: "Nápad je, ale chybí, kdo postaví web, nastaví platby nebo napíše texty.",
  },
  {
    icon: Megaphone,
    title: "Marketing až na konci",
    text: "Produkt je hotový, ale nikdo o něm neví. Zákazníky je potřeba hledat dřív.",
  },
  {
    icon: BarChart3,
    title: "Mylná představa o číslech",
    text: "Cena, marže a náklady od oka. Peníze dojdou dřív, než projekt začne vydělávat.",
  },
];

/** Absolventi s fotkou a jménem (se souhlasem, příběhy jsou i na webu Edu Partners). */
const FEATURED: { name: string; photo: string; text: string }[] = [
  {
    name: "Julie",
    photo: "/absolventi/julie.webp",
    text: "V kurzu postavila na WordPressu tržiště pro africkou zemi, kde nic takového neexistovalo. Funguje dodnes.",
  },
  {
    name: "Beata",
    photo: "/absolventi/beata.webp",
    text: "Zorientovala se v celém online byznysu, našla svůj obor a začala pracovat v Alze jako copywriterka.",
  },
  {
    name: "Sylva",
    photo: "/absolventi/sylva.webp",
    text: "Doktorandka japanologie na kariérní křižovatce. Objevila copywriting a dnes se jím živí.",
  },
  {
    name: "Bára",
    photo: "/absolventi/bara.webp",
    text: "Odešla z korporátního poradenství a z koníčku udělala práci. Dnes pro klienty fotí, dělá grafiku, weby i sociální sítě.",
  },
];

/** Další příběhy bez jmen. */
const STORIES: string[] = [
  "Student, který se chtěl naučit jen dělat weby, odešel s vlastním projektem. Pomáhá skladům prodat zboží, které by jinak skončilo v odpadu, a funguje dodnes.",
  "Studentka s rozpracovaným nápadem si ho v kurzu ověřila. Dnes prodává vlastní emoční karty, které pomáhají dětem rozmluvit se.",
  "Další absolventi se uchytili v PPC na Seznamu, radí malým firmám s optimalizací nebo stavějí landing page a funnely.",
];

const OFFER = [
  {
    title: "Jednotlivý kurz",
    text: "E-learning s osvědčením, když potřebujete doplnit jednu dovednost.",
    to: "/e-learning",
  },
  {
    title: "Studium Specialista internetového obchodu",
    text: "Celá cesta přes 7 bran, 20 setkání s lektory z praxe a vlastní projekt.",
    to: "/studium",
  },
  {
    title: "Rekvalifikace s Edu Partners",
    text: "Akreditovaný kurz a zkouška profesní kvalifikace.",
    to: "https://www.edu-partners.cz",
  },
];

/** Stránka „Příběh metodiky“: proč VISIBLE7 MICEK® vznikla, komu pomáhá a kdo za ní stojí. */
const StoryPage = () => {
  const navigate = useNavigate();
  const author = ADVISORS.find((a) => a.id === "michal-micek");
  const start = () => {
    track("feature_cta_click", { page: "pribeh-metodiky" });
    navigate("/home?novy");
  };

  useEffect(() => {
    document.title = "Příběh metodiky VISIBLE7 MICEK® | Jak vznikla a komu pomáhá";
    const meta = document.querySelector('meta[name="description"]');
    const prev = meta?.getAttribute("content") ?? null;
    meta?.setAttribute(
      "content",
      "Studenti kurzu Specialista internetového obchodu měli informací dost, chyběla jim linka. Z toho vznikla metodika VISIBLE7 MICEK®: sedm bran od nápadu po růst.",
    );
    const hash = window.location.hash.slice(1);
    if (hash) setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 50);
    else window.scrollTo(0, 0);
    return () => {
      if (meta && prev !== null) meta.setAttribute("content", prev);
    };
  }, []);

  const eyebrow = "text-sm font-bold uppercase tracking-[0.12em] text-leaf-700";
  const h2 = "mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader onStart={start} />
      <main>
        {/* Úvod */}
        <section className="px-4 pb-14 pt-14 sm:px-8 md:pb-20 md:pt-20">
          <div className="mx-auto max-w-3xl">
            <p className={eyebrow}>Příběh metodiky</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-[3.25rem]">
              Informací měli dost. Chyběla jim linka.
            </h1>
            <p className="mt-6 text-xl leading-relaxed text-muted-foreground">
              Tuhle metodiku jsem nevymyslel od stolu. Vyrostla z kurzu Specialista internetového obchodu, z toho, co mi
              studenti opakovaně říkali. Tak vám to povím celé.
            </p>
          </div>
        </section>

        {/* Jak to vzniklo – vlastními slovy */}
        <section className="bg-muted/40 px-4 py-16 sm:px-8 md:py-24">
          <div className="mx-auto grid max-w-5xl items-start gap-10 md:grid-cols-[16rem_1fr]">
            {author?.photo && (
              <img
                src={author.photo}
                alt="Michal Míček, autor metodiky VISIBLE7 MICEK®"
                className="aspect-square w-full rounded-3xl object-cover"
              />
            )}
            <div>
              <p className={eyebrow}>Jak to vzniklo</p>
              <div className="mt-4 space-y-4 text-lg leading-relaxed">
                <p>
                  „Někdy po třetím, čtvrtém běhu kurzu mi lidé začali pořád dokola říkat to samé. Informací je opravdu
                  obrovské množství, ale ve finále si je nedokážou spojit dohromady. Do jednoho projektu, do jedné
                  linky. A to jsem se jim to tam snažil předat, jak nejlíp to šlo.
                </p>
                <p>
                  Takže jsem vzal model Stage-Gate, podle kterého firmy vyvíjejí nové produkty, a ohnul jsem si ho na
                  online byznys. Vzniklo sedm bran a každá má svůj vlastní smysl: najít nápad, popsat ho, napočítat,
                  postavit, napojit na marketing, spustit a růst.
                </p>
                <p>
                  Naprostý game changer byl pro většinu lidí modrý oceán. Najednou jim docvaklo, že musí najít novou
                  hodnotu. A nemusí to být ani produkt, klidně to je dovednost, kterou nabídnou jinak než ostatní.“
                </p>
              </div>
              <p className="mt-5 font-semibold">{author?.name ?? "Michal Míček"}, autor metodiky</p>
            </div>
          </div>
        </section>

        {/* Absolventi */}
        <section id="absolventi" className="scroll-mt-20 px-4 py-16 sm:px-8 md:py-24">
          <div className="mx-auto max-w-5xl">
            <p className={eyebrow}>Co se stalo potom</p>
            <h2 className={`${h2} max-w-2xl`}>Přišli pro jednu dovednost. Odešli s projektem nebo s novou prací.</h2>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">
              Skoro každý druhý telefonát začíná stejnou otázkou: „A pomohlo to vůbec někomu?“ Pomohlo. S absolventy
              jsme v kontaktu i po roce a ptáme se jich, jak se jim daří. Tady je pár příběhů.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURED.map((f) => (
                <figure key={f.name} className="flex flex-col rounded-3xl border border-border bg-card p-6">
                  <img
                    src={f.photo}
                    alt={`${f.name}, absolventka kurzu Edu Partners`}
                    className="h-20 w-20 rounded-full object-cover"
                    loading="lazy"
                  />
                  <figcaption className="mt-4 text-lg font-bold">{f.name}</figcaption>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{f.text}</p>
                </figure>
              ))}
            </div>
            <ul className="mt-4 grid gap-4 md:grid-cols-3">
              {STORIES.map((s) => (
                <li key={s} className="flex gap-3 rounded-2xl border border-border bg-card p-5 leading-relaxed">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-signal text-signal-foreground">
                    <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden="true" />
                  </span>
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted-foreground">
              Takových lidí je opravdu hodně. Některé projekty jsou ještě v přípravě a nebylo by fér je sdílet dřív, než
              je jejich autoři spustí.
            </p>
          </div>
        </section>

        {/* Čtyři typy lidí */}
        <section className="px-4 py-16 sm:px-8 md:py-24">
          <div className="mx-auto max-w-5xl">
            <p className={eyebrow}>Pro koho</p>
            <h2 className={`${h2} max-w-2xl`}>Ke mně do kurzu chodí čtyři typy lidí. Všem chybí to samé.</h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TYPES.map((t) => (
                <div key={t.title} className="rounded-3xl border border-border bg-card p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
                    <t.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{t.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{t.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 max-w-3xl text-lg leading-relaxed text-muted-foreground">
              Všem chybí jedna věc: jak ten svůj byznys propojit úplně od začátku. Najít nápad, popsat si ho, představit
              si ho, napočítat ho, sám si ho postavit, napojit na marketing a udělat launch. A kde tohle chybí, tam se
              projekty lámou na třech věcech.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {BREAKS.map((b) => (
                <div key={b.title} className="flex gap-4 rounded-2xl bg-muted/50 p-5">
                  <b.icon className="mt-0.5 h-5 w-5 shrink-0 text-leaf-700" aria-hidden="true" />
                  <div>
                    <p className="font-bold">{b.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{b.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sedm bran */}
        <section className="bg-muted/40 px-4 py-16 sm:px-8 md:py-24">
          <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className={eyebrow}>Metoda</p>
              <h2 className={h2}>Sedm bran. Jedna linka.</h2>
              <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted-foreground">
                <p>
                  Na metodice se mi nejvíc líbí právě ty brány. Hodně lidí začíná od prostředka. Staví e-shop a
                  zapomenou na to hlavní: pro koho to dělají a jestli to vůbec někoho zajímá. Brána končí podmínkou a
                  dál jdete, až když ji splníte. Tím se selhání opravdu extrémně minimalizuje.
                </p>
                <p>
                  Nejdřív se podíváte, jaká je ta hodnota a pro koho. Pak si projekt popíšete v Lean Canvasu a vidíte ho
                  celý, z ptačí perspektivy. Teprve potom jdete do čísel: dává to smysl, uživí vás ten trh? Když někdo
                  založí e-shop za 50 000 Kč a vydělá 10 000, tak to prostě smysl nedává. Musí začít z druhé strany.
                </p>
                <p>
                  Metoda je cesta a know-how z kurzů je auto, ve kterém po ní jedete. Nejdřív ověřit, pak investovat.
                  Tomu říkám podnikatelský minimalismus.
                </p>
              </div>
            </div>
            <ol className="grid gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <li key={n} className="flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground">
                    {n}
                  </span>
                  <span className="font-semibold">{GATE_NAMES[n]}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Bezpečné prostředí a změna myšlení */}
        <section className="px-3 py-2 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-5xl rounded-[2rem] bg-primary px-4 py-16 text-white sm:px-8 md:py-20">
            <div className="mx-auto max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-signal">O co jde doopravdy</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Nemusíte honit peníze. Když to děláte dobře, přijdou samy.
              </h2>
              <div className="mt-6 space-y-4 text-lg leading-relaxed text-white/85">
                <p>
                  Cílem opravdu není jen vydělat peníze. Aby peníze přišly samy, musíte se začít dívat jinak, na svět i
                  na příležitosti kolem sebe. Tohle je ta skutečná změna. VISIBLE7 je ve finále jen cesta, jak se k ní
                  dostat.
                </p>
                <p>
                  A je to bezpečné prostředí. Můžete se ptát na cokoli, zkoušet a chybovat. Váš projekt nikdo cizí
                  nevidí a kolem sebe máte lidi, kteří jdou stejnou cestou.
                </p>
                <p>
                  Nedávno jsem se potkal s absolventy po roce. Sami si udělali večírek, chtěli se vidět a řekli mi, že
                  jim to v životě pomohlo dívat se na svět jinýma očima. Tohle mě na tom baví nejvíc. Proto teď děláme
                  pravidelná čtvrtletní setkání.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pády */}
        <section className="px-4 py-16 sm:px-8 md:py-24">
          <div className="mx-auto max-w-3xl">
            <p className={eyebrow}>Ani mně to nevyšlo hned</p>
            <h2 className={h2}>Za 15 let jsem si prošel i pády.</h2>
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted-foreground">
              <p>
                „Začal jsem podnikat a nedařilo se. Byly chvíle, kdy jsem nevěděl, jestli mám sílu jít dál. Ve finále mě
                to naučilo dvě věci, které dnes předávám dál.
              </p>
              <p>
                Zaprvé, je to opravdu otázka nastavení mysli. Zadruhé, držet se svého oboru. Když chcete stavět domy, k
                tomu zakládat pekárnu a ještě mít autoservis, nedotáhnete nic. Já jsem měl tu možnost: zkušenosti, lidi
                z praxe kolem sebe a firmu, se kterou to můžu dělat. Spousta lidí takovou šanci nemá, tak ji chci dát
                dál jim.
              </p>
              <p>
                A ještě jedna věc: zkušenost je opravdu nepřenositelná. To, že se vám zrovna nedaří, je ve finále cesta
                k úspěchu. Každý růst bolí a bez toho to prostě nejde.“
              </p>
            </div>
          </div>
        </section>

        {/* Co tu najdete + autor */}
        <section id="kdo" className="scroll-mt-20 bg-muted/40 px-4 py-16 sm:px-8 md:py-24">
          <div className="mx-auto max-w-5xl">
            <p className={eyebrow}>micek.academy</p>
            <h2 className={`${h2} max-w-2xl`}>Všechno jsem dal pod jednu střechu. Každý si tu najde to svoje.</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {OFFER.map((o) => (
                <a
                  key={o.title}
                  href={o.to}
                  {...(o.to.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex flex-col rounded-3xl border border-border bg-card p-6 hover:border-primary"
                >
                  <h3 className="text-lg font-bold">{o.title}</h3>
                  <p className="mt-1 flex-1 leading-relaxed text-muted-foreground">{o.text}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-leaf-700">
                    Více <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </a>
              ))}
            </div>
            <p className="mt-8 max-w-3xl text-lg leading-relaxed text-muted-foreground">
              „Studentům vždycky říkám: jednou Edu, vždycky Edu. Kdo k nám jednou přijde, ten už u nás prostě zůstane.
              Na kurz, na setkání, nebo jen zavolá, když se zasekne. micek.academy je ve finále jen nová střecha pro to
              samé. Pořád za tím stojí Edu Partners, učíme od roku 2011, máme akreditaci MŠMT pro rekvalifikace a
              autorizaci MPO pro zkoušku profesní kvalifikace. A nejste v tom sami: učí vás lektoři a mentoři, kteří se
              marketingem, analytikou, kampaněmi nebo e-shopy opravdu živí.“
            </p>
            <p className="mt-3 font-semibold">{author?.name ?? "Michal Míček"}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={start}
                className="v7-trap-btn v7-phi-lg inline-flex h-14 items-center justify-center gap-2 pl-7 pr-12 text-base font-bold text-signal-foreground"
              >
                Diagnostika zdarma <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <Link to="/#poradci" className="font-semibold text-primary underline-offset-4 hover:underline">
                Poznejte lektory
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer variant="full" />
    </div>
  );
};

export default StoryPage;
