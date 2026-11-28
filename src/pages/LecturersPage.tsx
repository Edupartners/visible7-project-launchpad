import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Briefcase, GraduationCap, MapPin, MessagesSquare } from "lucide-react";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { ADVISORS, CONSULTATION, initials } from "@/lib/advisors";
import { STUDY } from "@/lib/study";
import { track } from "@/lib/track";

const WHY = [
  {
    icon: Briefcase,
    title: "Jen z praxe",
    text: "Každý lektor se tím, co učí, opravdu živí. Kampaně, analytika, e-shopy, účetnictví nebo právo. Žádná teorie z učebnic.",
  },
  {
    icon: GraduationCap,
    title: "Lektor je zároveň mentor",
    text: `Ve studiu se s lektory potkáte na ${STUDY.sessions} setkáních a probíráte s nimi svůj vlastní projekt, ne cizí příklady.`,
  },
  {
    icon: MessagesSquare,
    title: "Když se zaseknete",
    text: `Domluvíte si konzultaci s konkrétním člověkem: ${CONSULTATION.minutes} minut, orientačně ${CONSULTATION.price.toLocaleString("cs-CZ")} Kč.`,
  },
];

/** Veřejná stránka „Lektoři a poradci“: kdo učí, v čem je dobrý a jak se k němu dostat. */
const LecturersPage = () => {
  const navigate = useNavigate();
  const start = () => {
    track("feature_cta_click", { page: "lektori" });
    navigate("/home?novy");
  };

  useEffect(() => {
    document.title = "Lektoři a poradci z praxe | VISIBLE7 MICEK";
    const meta = document.querySelector('meta[name="description"]');
    const prev = meta?.getAttribute("content") ?? null;
    meta?.setAttribute(
      "content",
      "Učí vás profíci z praxe: PPC, Facebook, analytika, copywriting, grafika, e-shopy, účetnictví i právo. Lektoři Edu Partners, vzděláváme od roku 2011.",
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
        <section className="px-4 pb-12 pt-14 sm:px-8 md:pb-16 md:pt-20">
          <div className="mx-auto max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-leaf-700">Lektoři a poradci</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-[3.25rem]">
              Učí vás profíci z praxe. Nejste v tom sami.
            </h1>
            <p className="mt-6 text-xl leading-relaxed text-muted-foreground">
              Není to one man show. Za kurzy stojí {ADVISORS.length} lidí, kteří se marketingem, e-shopy, daty,
              účetnictvím nebo právem každý den živí. A to, co dělají, vám umí předat.
            </p>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-8">
          <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-3">
            {WHY.map((w) => (
              <div key={w.title} className="rounded-3xl bg-muted/50 p-6">
                <w.icon className="h-6 w-6 text-leaf-700" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-bold">{w.title}</h2>
                <p className="mt-1 leading-relaxed text-muted-foreground">{w.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-muted/40 px-4 py-16 sm:px-8 md:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Kdo vás bude učit</h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ADVISORS.map((a) => (
                <li key={a.id} className="flex flex-col rounded-3xl border border-border bg-card p-6">
                  {a.photo ? (
                    <img
                      src={a.photo}
                      alt={a.name}
                      loading="lazy"
                      className="h-24 w-24 rounded-full object-cover object-top"
                    />
                  ) : (
                    <span className="flex h-24 w-24 items-center justify-center rounded-full bg-leaf-100 text-2xl font-extrabold text-leaf-700">
                      {initials(a.name)}
                    </span>
                  )}
                  <h3 className="mt-4 text-lg font-bold leading-snug">{a.name}</h3>
                  <p className="text-sm font-semibold text-leaf-700">{a.focus}</p>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{a.bio}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="px-4 py-16 sm:px-8 md:py-20">
          <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2 md:items-center">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Za kurzy stojí Edu Partners</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                Vzděláváme od roku 2011. Máme akreditaci MŠMT pro rekvalifikace a autorizaci MPO pro zkoušku profesní
                kvalifikace. Jednou Edu, vždycky Edu.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={start}
                  className="v7-trap-btn v7-phi-lg inline-flex h-14 items-center justify-center gap-2 pl-7 pr-12 text-base font-bold text-signal-foreground"
                >
                  Diagnostika zdarma <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <Link to="/studium" className="font-semibold text-primary underline-offset-4 hover:underline">
                  Studium s lektory
                </Link>
              </div>
            </div>
            <ul className="space-y-3">
              {[
                ["Praha", "Podolská 50, Praha 4, 4. patro (tramvaj Dvorce)"],
                ["Ostrava", "Raisova 889/5, Ostrava"],
              ].map(([city, addr]) => (
                <li key={city} className="flex gap-4 rounded-2xl border border-border bg-card p-5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-leaf-700" aria-hidden="true" />
                  <span>
                    <b className="block">{city}</b>
                    <span className="text-muted-foreground">{addr}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer variant="full" />
    </div>
  );
};

export default LecturersPage;
