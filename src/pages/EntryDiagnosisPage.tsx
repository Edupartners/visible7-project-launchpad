import { useEffect, useState } from "react";
import { takePendingEntry } from "@/lib/pendingDiagnosis";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Compass, GraduationCap, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { SidebarLayout } from "@/components/layout/AppSidebar";
import { DiagnosisWizard } from "@/components/diagnosis/DiagnosisWizard";
import { PositionMatrix } from "@/components/diagnosis/PositionMatrix";
import { Button } from "@/components/ui/button";
import { useSupabaseProgress } from "@/hooks/useSupabaseProgress";
import { useProject } from "@/contexts/ProjectContext";
import { useIsStudent } from "@/lib/studySchedule";
import { celebrate } from "@/lib/celebrate";
import { track } from "@/lib/track";
import { useAccess } from "@/lib/access";
import { canBuy, kc, monthsLabel, useShop } from "@/lib/shop";
import {
  EMPTY_ENTRY,
  ENTRY_KEY,
  EntryAnswers,
  EntryDiagnosis,
  GATE_LABEL,
  GOALS,
  MODEL_NAMES,
  entryResult,
  gateRoute,
  goalOf,
} from "@/lib/entryDiagnosis";
import { PathCard, VisionCard } from "@/components/diagnosis/PathResult";

/** Výsledek: talent jako hlavní zpráva, pak co umíte a co se doučíte (seskupeno po branách). */
const EntryResult = ({
  d,
  onEdit,
  onTalent,
  onSave,
}: {
  d: EntryDiagnosis;
  onEdit: () => void;
  onTalent: () => void;
  onSave: (d: EntryDiagnosis) => void;
}) => {
  const navigate = useNavigate();
  const isStudent = useIsStudent();
  const r = entryResult(d.answers);
  const toLearn = [...r.some, ...r.learn];
  const byGate = [1, 2, 3, 4, 5]
    .map((g) => ({ gate: g, items: toLearn.filter((s) => s.gate === g) }))
    .filter((g) => g.items.length);
  const [completed] = useSupabaseProgress<number[]>("completed_phases", []);
  const nextGate = [1, 2, 3, 4, 5, 6, 7].find((g) => !completed.includes(g)) ?? null;
  const access = useAccess();
  const shop = useShop();
  const locked = !access.loading && !access.full;
  const goal = GOALS.find((g) => g.id === goalOf(d.answers));
  const t = r.talent;
  const count = (n: number) => (n === 1 ? "1 věc" : `${n} ${n < 5 ? "věci" : "věcí"}`);

  return (
    <div className="space-y-6">
      <p className="text-sm font-semibold text-leaf-700">Výsledek vaší diagnostiky</p>

      <VisionCard
        answers={d.answers}
        onSave={(vision) => {
          onSave({ ...d, answers: { ...d.answers, vision } });
          track("entry_vision_edit", {});
        }}
      />
      <PathCard answers={d.answers} nextGate={nextGate} />

      {t ? (
        <section aria-labelledby="talent" className="rounded-3xl border border-border bg-muted/40 p-6 sm:p-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-leaf-700">
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Na co máte talent
          </p>
          <h2 id="talent" className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t.balanced ? "Všestranný typ" : t.top.name}
            {t.second && <span className="text-muted-foreground"> a {t.second.name.toLowerCase()}</span>}
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-foreground/85">
            {t.balanced
              ? "Baví vás od všeho trochu. U startu je to výhoda: zvládnete tvořit, mluvit s lidmi, počítat i dotahovat věci. Začněte tím, co vás láká nejvíc."
              : t.top.text}
          </p>
          {!t.balanced && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">Co vám půjde samo</p>
                <ul className="mt-2 space-y-1.5">
                  {[...t.top.easy, ...(t.second?.easy.slice(0, 1) ?? [])].map((e) => (
                    <li key={e.label} className="flex items-start gap-2">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-leaf-700" aria-hidden="true" />
                      <span>
                        {e.label} <span className="text-sm text-muted-foreground">· brána {e.gate}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              {t.weakest && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Na co si dát pozor</p>
                  <p className="mt-2 text-foreground/85">{t.weakest.help}</p>
                </div>
              )}
            </div>
          )}
          <p className="mt-6 text-xs text-muted-foreground">
            Vychází z vašich voleb ve dvojicích. Není to psychologický test, jen vodítko, kde začít s chutí.
          </p>
        </section>
      ) : (
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Tohle zvládnete.</h2>
          <button
            type="button"
            onClick={onTalent}
            className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-3 text-left text-sm font-semibold text-white hover:bg-primary/90"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
            Nově: zjistěte, na co máte talent (10 rychlých dvojic)
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      )}

      <PositionMatrix answers={d.answers} />

      <section aria-labelledby="start">
        <h2 id="start" className="text-xl font-bold sm:text-2xl">
          {toLearn.length === 0
            ? "Ke startu máte všechno. Můžete jít rovnou na věc."
            : r.can.length === 0
              ? `Ke startu se doučíte ${count(toLearn.length)}. Dá se to naučit a obvykle je toho míň, než si myslíte.`
              : `Ke startu už umíte ${r.can.length} z ${r.total}. Doučíte se ${count(toLearn.length)}.`}
        </h2>
        <div className={`mt-4 grid gap-4 ${byGate.length ? "md:grid-cols-[2fr_3fr]" : ""}`}>
          <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-bold">
              <Check className="h-5 w-5 text-leaf-600" aria-hidden="true" /> Co už umíte
            </h3>
            {r.can.length ? (
              <ul className="mt-3 space-y-2">
                {r.can.map((s) => (
                  <li key={s.id} className="flex gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" aria-hidden="true" />
                    {s.label}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Zatím nic z toho. To je úplně normální, většina lidí začíná přesně tady.
              </p>
            )}
          </div>

          {byGate.length > 0 && (
            <div className="rounded-3xl border-[3px] border-signal bg-card p-5 sm:p-6">
              <h3 className="flex items-center gap-2 font-bold">
                <Compass className="h-5 w-5 text-primary" aria-hidden="true" /> Co se doučíte, brána po bráně
              </h3>
              <ol className="mt-3 space-y-4">
                {byGate.map((g) => (
                  <li key={g.gate}>
                    <Link
                      to={gateRoute(g.gate)}
                      className="inline-flex items-center gap-1 text-sm font-bold text-leaf-700 hover:underline"
                    >
                      {GATE_LABEL[g.gate]} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <ul className="mt-1.5 space-y-1.5">
                      {g.items.map((s) => (
                        <li key={s.id} className="text-sm">
                          {s.label}
                          {r.easySkills.has(s.id) ? (
                            <span className="ml-2 whitespace-nowrap rounded-full bg-signal/40 px-2 py-0.5 text-xs font-semibold">
                              s vaším talentem rychle
                            </span>
                          ) : d.answers.skills[s.id] === "trochu" ? (
                            <span className="ml-2 whitespace-nowrap text-xs text-muted-foreground">jen zopakovat</span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-3xl bg-muted/60 p-5 sm:p-6">
        <ul className="space-y-2 text-sm">
          {r.models.length === 0 && d.answers.want === "nevim" && (
            <li>
              <span className="font-semibold">Co dělat: </span>Nevadí, že ještě nevíte. Typ podnikání vyberete v bráně 2
              podle toho, co vás láká nejvíc.
            </li>
          )}
          {r.models.length > 0 && (
            <li>
              <span className="font-semibold">
                {d.answers.want === "nevim" ? "Podle talentu se hodí: " : "Hodí se: "}
              </span>
              {r.models.map((m) => MODEL_NAMES[m]).join(" nebo ")}. Definitivně si vyberete v bráně 2.
            </li>
          )}
          <li>
            <span className="font-semibold">Cíl: </span>
            {goal?.label}. Změníte ho tlačítkem Upravit odpovědi.
          </li>
          <li>
            <span className="font-semibold">Čas: </span>
            {r.slow
              ? "Při 3 hodinách týdně počítejte spíš s celým semestrem. Hlavní je pravidelnost."
              : "Při pravidelné práci zvládnete start během semestru."}
          </li>
          <li>
            <span className="font-semibold">Kdo co dělá: </span>Brány vyplňujete vy. AI pomůže s formulací, lektor s
            tím, co nepůjde.
          </li>
        </ul>
      </section>

      {locked && (
        <section className="rounded-3xl border-[3px] border-signal bg-card p-5 sm:p-6">
          <h2 className="text-lg font-bold">Další krok: členství VISIBLE7</h2>
          <p className="mt-1 text-muted-foreground">
            Všech 7 bran, e-learning a 4 vybrané semináře na {monthsLabel(shop.months)} za {kc(shop.price)}. Vaše
            diagnostika zůstává uložená a brány na ni navážou.
          </p>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={() =>
            locked
              ? navigate(canBuy(shop) ? "/clenstvi" : "/cenik")
              : navigate(nextGate ? gateRoute(nextGate) : "/home")
          }
          className="v7-trap-btn h-12 pl-6 pr-11 text-base font-bold text-signal-foreground"
        >
          {locked
            ? "Získat členství"
            : !nextGate
              ? "Na přehled"
              : nextGate === 1
                ? "Začít bránou 1"
                : `Pokračovat bránou ${nextGate}`}{" "}
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
        {isStudent && (
          <Button variant="outline" className="h-12" onClick={() => navigate("/moje-studium")}>
            <GraduationCap className="mr-2 h-4 w-4" /> Rozvrh studia
          </Button>
        )}
        <Button variant="ghost" className="h-12" onClick={() => onEdit()}>
          <RotateCcw className="mr-2 h-4 w-4" /> Upravit odpovědi
        </Button>
      </div>
    </div>
  );
};

const EntryDiagnosisPage = () => {
  const { currentProject } = useProject();
  const [saved, setSaved, { loading }] = useSupabaseProgress<EntryDiagnosis | null>(ENTRY_KEY, null);
  const [editing, setEditing] = useState(false);
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [a, setA] = useState<EntryAnswers>(EMPTY_ENTRY);
  const [wizKey, setWizKey] = useState(0);

  // Výsledek z veřejného testu (vyplněný před registrací) se po přihlášení uloží do projektu.
  useEffect(() => {
    if (loading || !currentProject) return;
    const pending = takePendingEntry();
    // Kdo už diagnostiku uloženou má, ponechá si ji; čekající výsledek se jen zahodí.
    if (!pending || saved) return;
    setSaved(pending);
    track("entry_diagnosis_claimed", { level: pending.answers.level, want: pending.answers.want }, currentProject.id);
  }, [loading, currentProject, saved, setSaved]);

  const finish = (answers: EntryAnswers) => {
    const d: EntryDiagnosis = { answers, createdAt: new Date().toISOString() };
    setSaved(d);
    setEditing(false);
    setStarted(false);
    celebrate("small");
    const r = entryResult(d.answers);
    track(
      "entry_diagnosis_done",
      {
        level: answers.level,
        goal: answers.goal ?? null,
        want: answers.want,
        can: r.can.length,
        talent: r.talent?.top.id ?? null,
      },
      currentProject?.id,
    );
    window.scrollTo({ top: 0 });
  };

  const edit = (at = 0) => {
    if (saved) setA(saved.answers);
    setStep(at);
    setWizKey((k) => k + 1);
    setEditing(true);
    setStarted(true);
    window.scrollTo({ top: 0 });
  };

  return (
    <SidebarLayout>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
        {loading ? (
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
        ) : saved && !editing ? (
          <EntryResult d={saved} onEdit={edit} onTalent={() => edit(2)} onSave={setSaved} />
        ) : !started ? (
          <section className="mx-auto max-w-2xl">
            <p className="text-sm font-semibold text-leaf-700">Vstupní diagnostika · asi 4 minuty</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Co už umíte a co vám chybí ke startu
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">
              Ke spuštění vlastního projektu obvykle stačí méně, než si myslíte. Zjistíme spolu, na co máte talent a co
              vám ke startu opravdu chybí.
            </p>
            <p className="mt-3 text-lg text-muted-foreground">
              Pak si vyberete cestu rychlého startu, nebo cestu kompletního studia e-commerce.
            </p>
            <Button
              onClick={() => setStarted(true)}
              className="v7-trap-btn mt-8 h-12 pl-6 pr-11 text-base font-bold text-signal-foreground"
            >
              Začít <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </section>
        ) : (
          <DiagnosisWizard
            key={wizKey}
            initial={a}
            startStep={step}
            onFinish={finish}
            onBack={() => (editing ? setEditing(false) : setStarted(false))}
          />
        )}
      </main>
    </SidebarLayout>
  );
};

export default EntryDiagnosisPage;
