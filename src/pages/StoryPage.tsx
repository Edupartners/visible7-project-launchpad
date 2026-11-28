import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BarChart3, Check, GraduationCap, Megaphone, Wrench, type LucideIcon } from "lucide-react";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { ADVISORS } from "@/lib/advisors";
import { GATE_NAMES } from "@/lib/certificates";
import { track } from "@/lib/track";

/** Tři místa, kde se projekty nejčastěji lámou (vychází z kurzů Edu Partners). */
const BREAKS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Wrench,
    title: "Chybějící dovednosti",
    text: "Nápad je, ale chybí, kdo postaví web, nastaví platby nebo napíše texty. Projekt stojí a čeká.",
  },
  {
    icon: Megaphone,
    title: "Marketing až na konci",
    text: "Produkt je hotový, ale nikdo o něm neví. Zákazníky je potřeba hledat dřív, než je všechno dokončené.",
  },
  {
    icon: BarChart3,
    title: "Mylná představa o číslech",
    text: "Cena, marže a náklady se počítají od oka. Peníze dojdou dřív, než projekt začne vydělávat.",
  },
];

const HELPS = [
  "Víte, co udělat dnes, a nemusíte řešit všechno najednou.",
  "Neutrácíte za věci, které zatím nepotřebujete. Začnete s minimem a stavíte postupně.",
  "Pracujete na vlastním projektu, ne na modelovém příkladu.",
  "Když se zaseknete, máte mentora a poradce z praxe.",
  "Na konci máte plán, čísla, web a pitch. Ve studiu i profesní kvalifikaci.",
];

/** Stránka „Příběh metodiky“: proč VISIBLE7 MICEK® vznikla, jak pomáhá a kdo za ní stojí. */
const StoryPage = () => {
  const navigate = useNavigate();
  const author = ADVISORS.find((a) => a.id === "michal-micek");
  const start = () => {
    track("feature_cta_click", { page: "pribeh-metodiky" });
    navigate("/home?novy");
  };

  useEffect(() => {
    document.title = "Příběh metodiky VISIBLE7 MICEK® | Proč vznikla a jak pomáhá";
    const meta = document.querySelector('meta[name="description"]');
    const prev = meta?.getAttribute("content") ?? null;
    meta?.setAttribute(
      "content",
      "Metodika VISIBLE7 MICEK® vyrostla z kurzů podnikání Edu Partners. Sedm bran od nápadu po růst, vlastní projekt a mentor z praxe.",
    );
    window.scrollTo(0, 0);
    return () => {
      if (meta && prev !== null) meta.setAttribute("content", prev);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader onStart={start} />
      <main>
        <section className="px-4 pb-14 pt-14 sm:px-8 md:pb-20 md:pt-20">
          <div className="mx-auto max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-leaf-700">Příběh metodiky</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-[3.25rem]">
              Metodika, která vyrostla z kurzů, ne od stolu.
            </h1>
            <p className="mt-6 text-xl leading-relaxed text-muted-foreground">
              Od roku 2011 učíme v Edu Partners lidi podnikat. Přes 1&nbsp;000 absolventů kurzů podnikání nám ukázalo,
              kde se projekty nejčastěji lámou. Z těchto zkušeností vznikla metodika VISIBLE7 MICEK®: sedm bran, které
              vás provedou od nápadu po růst.
            </p>
          </div>
        </section>

        <section className="bg-muted/40 px-4 py-16 sm:px-8 md:py-24">
          <div className="mx-auto max-w-6xl">
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-leaf-700">Proč vznikla</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
              Projekty nekrachují na nápadu. Krachují na třech věcech.
            </h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {BREAKS.map((b, i) => (
                <div key={b.title} className="rounded-3xl border border-border bg-card p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
                      <b.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-bold text-muted-foreground">{i + 1}.</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{b.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{b.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-16 sm:px-8 md:py-24">
          <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-leaf-700">Co jsme s tím udělali</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Krok za krokem, s minimem zdrojů.
              </h2>
              <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted-foreground">
                <p>
                  Základem je podnikatelský minimalismus: začít s tím, co máte, ověřit zájem zákazníků a stavět
                  postupně. Nejdřív ověřit, pak investovat.
                </p>
                <p>
                  Cesta je rozdělená do sedmi bran. Na konci každé je kontrolní otázka a dál jdete, až když na ni umíte
                  odpovědět. Tak se nestane, že stavíte e-shop pro produkt, o který nikdo nestojí.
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

        <section className="px-3 py-2 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1280px] rounded-[2rem] bg-primary px-4 py-16 text-white sm:px-8 md:py-20">
            <div className="mx-auto max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-signal">Jak vám pomůže</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Méně chaosu, víc hotové práce.
              </h2>
              <ul className="mt-8 space-y-4">
                {HELPS.map((h) => (
                  <li key={h} className="flex gap-3 text-lg text-white/90">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-signal text-signal-foreground">
                      <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden="true" />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="kdo" className="scroll-mt-20 px-4 py-16 sm:px-8 md:py-24">
          <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[18rem_1fr]">
            {author?.photo && (
              <img
                src={author.photo}
                alt="Michal Míček, autor metodiky VISIBLE7 MICEK®"
                className="aspect-square w-full rounded-3xl object-cover"
              />
            )}
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-leaf-700">Kdo za tím stojí</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{author?.name}</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{author?.bio}</p>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                Edu Partners má akreditaci MŠMT pro rekvalifikace a autorizaci MPO pro zkoušku profesní kvalifikace.
                Kurzy vedeme v Praze a v Ostravě. S metodikou vám pomáhají lektoři a poradci, kteří vlastní byznys sami
                rozjeli.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={start}
                  className="v7-trap-btn v7-phi-lg inline-flex h-14 items-center justify-center gap-2 pl-7 pr-12 text-base font-bold text-signal-foreground"
                >
                  Diagnostika zdarma <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <Link
                  to="/studium"
                  className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
                >
                  <GraduationCap className="h-5 w-5" aria-hidden="true" /> Studium Specialista internetového obchodu
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer variant="full" />
    </div>
  );
};

export default StoryPage;
