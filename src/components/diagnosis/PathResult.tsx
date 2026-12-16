/**
 * Závěr vstupní diagnostiky: vize jednou větou, proč do toho jít, cesta podle cíle a první krok.
 * Cesty vedou na tři produkty: kurzy s certifikátem, 7 bran, studium Specialista internetového obchodu.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Pencil, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { courseById } from "@/lib/courses";
import { recommendedCourses } from "@/lib/courseRecommend";
import {
  EntryAnswers,
  GATE_LABEL,
  GOALS,
  WHYS,
  entryResult,
  gateRoute,
  goalOf,
  visionText,
} from "@/lib/entryDiagnosis";

/** Vize a důvody. S onSave jde vizi přepsat vlastními slovy. */
export function VisionCard({
  answers,
  onSave,
  showTalent = true,
}: {
  answers: EntryAnswers;
  onSave?: (vision: string) => void;
  /** Ve veřejném výsledku je talent hned pod kartou, tak ho neopakujeme. */
  showTalent?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const vision = visionText(answers);
  const whys = (answers.why ?? []).map((id) => WHYS.find((w) => w.id === id)?.label).filter(Boolean) as string[];
  const t = showTalent ? entryResult(answers).talent : null;

  return (
    <section aria-labelledby="vize" className="rounded-3xl border-[3px] border-signal bg-card p-6 sm:p-8">
      <p id="vize" className="flex items-center gap-2 text-sm font-semibold text-leaf-700">
        <Quote className="h-4 w-4" aria-hidden="true" /> Vaše vize
      </p>
      {editing ? (
        <div className="mt-3 space-y-3">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            maxLength={300}
            className="text-lg"
            aria-label="Vaše vize vlastními slovy"
          />
          <div className="flex gap-2">
            <Button
              onClick={() => {
                onSave?.(draft.trim());
                setEditing(false);
              }}
            >
              Uložit
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Zrušit
            </Button>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-2 text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">„{vision}“</p>
          {onSave && (
            <button
              type="button"
              onClick={() => {
                setDraft(vision);
                setEditing(true);
              }}
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Napsat vlastními slovy
            </button>
          )}
        </>
      )}

      {(whys.length > 0 || t) && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {whys.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Proč do toho jdete</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {whys.map((w) => (
                  <li key={w} className="rounded-full bg-leaf-50 px-3 py-1 text-sm font-semibold ring-1 ring-leaf-200">
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {t && (
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Co pro to máte</p>
              <p className="mt-2">
                {t.balanced
                  ? "Zvládnete od všeho trochu: tvořit, mluvit s lidmi, počítat i dotahovat věci."
                  : `${t.top.name}${t.second ? ` a ${t.second.name.toLowerCase()}` : ""}: ${t.top.easy
                      .map((e) => e.label.toLowerCase())
                      .join(", ")} vám půjde samo.`}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/** Cesta podle cíle s jedním hlavním krokem. */
export function PathCard({ answers, nextGate }: { answers: EntryAnswers; nextGate: number | null }) {
  const goal = goalOf(answers);
  const g = GOALS.find((x) => x.id === goal)!;
  const courses = recommendedCourses({ ...answers, level: "start" })
    .map((id) => courseById(id))
    .filter((c): c is NonNullable<typeof c> => !!c)
    .slice(0, 3);

  const path =
    goal === "certifikat"
      ? {
          title: "Kurzy s certifikátem",
          text: "Vyberte si jednu dovednost a dotáhněte ji do konce. Za každý kurz dostanete certifikát s ověřovacím kódem do životopisu i na LinkedIn.",
          step: courses[0]
            ? `Pusťte si první lekci kurzu „${courses[0].title}“.`
            : "Vyberte si jeden kurz a pusťte si první lekci.",
          cta: courses[0]
            ? { to: `/kurz/${courses[0].id}`, label: "Začít kurzem" }
            : { to: "/kurzy", label: "Vybrat kurz" },
        }
      : goal === "expert"
        ? {
            title: "Cesta ke specializaci: studium Specialista internetového obchodu",
            text: "E-commerce marketing jako celek: web, texty, reklama, SEO, měření i čísla. Studium končí zkouškou profesní kvalifikace a osvědčením, které můžete ukázat klientům i zaměstnavateli.",
            step: "Projděte si, jak studium probíhá, a vyberte termín. Mezitím můžete začít bránou 1.",
            cta: { to: "/studium", label: "Jak studium funguje" },
          }
        : {
            title: "7 bran VISIBLE7: od nápadu ke spuštěnému projektu",
            text: "Brány vás provedou krok za krokem. Vyplňujete je vy, AI pomůže s formulací a lektor s tím, co nepůjde.",
            step: nextGate
              ? nextGate === 1
                ? "Projděte bránu 1: Vize. Ujasníte si, pro koho projekt je a čím se budete lišit."
                : `Pokračujte: ${GATE_LABEL[nextGate] ?? `brána ${nextGate}`}.`
              : "Všechny brány máte hotové. Pokračujte na přehledu.",
            cta: nextGate
              ? { to: gateRoute(nextGate), label: `Otevřít bránu ${nextGate}` }
              : { to: "/home", label: "Na přehled" },
          };

  return (
    <section aria-labelledby="cesta" className="rounded-3xl bg-primary p-6 text-white sm:p-8">
      <p className="text-sm font-semibold text-signal">Vaše cesta · {g.label.toLowerCase()}</p>
      <h2 id="cesta" className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
        {path.title}
      </h2>
      <p className="mt-3 max-w-2xl text-white/85">{path.text}</p>

      {goal === "certifikat" && courses.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {courses.map((c) => (
            <li key={c.id}>
              <Link
                to={`/kurz/${c.id}`}
                className="inline-block rounded-full bg-white/10 px-3 py-1 text-sm font-semibold hover:bg-white/20"
              >
                {c.title}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 rounded-2xl bg-white/10 p-4">
        <p className="text-sm font-semibold text-signal">První krok na tento týden</p>
        <p className="mt-1 font-semibold">{path.step}</p>
      </div>

      <Button asChild className="v7-trap-btn mt-6 h-12 pl-6 pr-11 text-base font-bold text-signal-foreground">
        <Link to={path.cta.to}>
          {path.cta.label} <ArrowRight className="ml-2 h-5 w-5" />
        </Link>
      </Button>
    </section>
  );
}
