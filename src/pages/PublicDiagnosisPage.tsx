import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Lock, Sparkles } from "lucide-react";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { DiagnosisWizard } from "@/components/diagnosis/DiagnosisWizard";
import { VisionCard } from "@/components/diagnosis/PathResult";
import { PositionMatrix } from "@/components/diagnosis/PositionMatrix";
import { supabase } from "@/integrations/visible7/client";
import { EMPTY_ENTRY, EntryDiagnosis, GATE_LABEL, entryResult } from "@/lib/entryDiagnosis";
import { readPendingEntry, savePendingEntry } from "@/lib/pendingDiagnosis";
import { track } from "@/lib/track";

const count = (n: number) => (n === 1 ? "1 věc" : `${n} ${n < 5 ? "věci" : "věcí"}`);

/**
 * Veřejná vstupní diagnostika (model Hooked): otázky bez registrace, krátký výsledek hned,
 * podrobné vyhodnocení po bezplatné registraci. Odpovědi počkají v prohlížeči a po přihlášení
 * je převezme /diagnostika.
 */
const Teaser = ({ d }: { d: EntryDiagnosis }) => {
  const navigate = useNavigate();
  const r = entryResult(d.answers);
  const t = r.talent;
  const toLearn = [...r.some, ...r.learn];
  const byGate = [1, 2, 3, 4, 5]
    .map((g) => ({ gate: g, n: toLearn.filter((s) => s.gate === g).length }))
    .filter((g) => g.n);
  const save = () => {
    track("public_diagnosis_register_click", { can: r.can.length });
    navigate("/diagnostika?novy");
  };

  return (
    <div className="space-y-6">
      <p className="text-sm font-semibold text-leaf-700">Váš krátký výsledek</p>
      <VisionCard answers={d.answers} showTalent={false} />
      {t && (
        <section aria-labelledby="talent" className="rounded-3xl bg-primary p-6 text-white sm:p-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-signal">
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Na co máte talent
          </p>
          <h1 id="talent" className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t.balanced ? "Všestranný typ" : t.top.name}
            {t.second && <span className="text-white/70"> a {t.second.name.toLowerCase()}</span>}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-white/85">
            {t.balanced
              ? "Baví vás od všeho trochu. U startu je to výhoda: zvládnete tvořit, mluvit s lidmi, počítat i dotahovat věci."
              : t.top.text}
          </p>
          {!t.balanced && (
            <ul className="mt-5 space-y-1.5">
              {t.top.easy.slice(0, 2).map((e) => (
                <li key={e.label} className="flex items-start gap-2">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                  {e.label}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <PositionMatrix answers={d.answers} />

      <h2 className="text-xl font-bold sm:text-2xl">
        {toLearn.length === 0
          ? "Ke startu máte všechno."
          : `Ke startu už umíte ${r.can.length} z ${r.total}. Doučíte se ${count(toLearn.length)}.`}
      </h2>

      <section className="rounded-3xl border-[3px] border-signal bg-card p-5 sm:p-7">
        <h2 className="text-lg font-bold sm:text-xl">Podrobné vyhodnocení je připravené</h2>
        <ul className="mt-4 space-y-2.5">
          {byGate.map((g) => (
            <li key={g.gate} className="flex items-start gap-3">
              <Lock className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>
                <span className="font-semibold">{GATE_LABEL[g.gate]}</span>{" "}
                <span className="whitespace-nowrap text-sm text-muted-foreground">· {count(g.n)} k doučení</span>
              </span>
            </li>
          ))}
          <li className="flex items-center gap-3">
            <Lock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="font-semibold">Vaše cesta podle cíle a první krok na tento týden</span>
          </li>
          <li className="flex items-center gap-3">
            <Lock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="font-semibold">Které podnikání se vám hodí</span>
          </li>
          <li className="flex items-center gap-3">
            <Lock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="font-semibold">Kolik času start zabere a čím začít</span>
          </li>
        </ul>
        <Button
          onClick={save}
          className="v7-trap-btn mt-6 h-12 w-full pl-6 pr-11 text-base font-bold text-signal-foreground sm:w-auto"
        >
          Uložit výsledek a zobrazit vše <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
        <p className="mt-3 text-sm text-muted-foreground">
          Registrace je zdarma a nic neplatíte. Odpovědi se vám uloží do profilu a brány na ně navážou. Už máte účet?{" "}
          <Link to="/diagnostika" className="font-semibold text-primary underline-offset-4 hover:underline">
            Přihlaste se
          </Link>
        </p>
      </section>
    </div>
  );
};

const PublicDiagnosisPage = () => {
  const navigate = useNavigate();
  const [result, setResult] = useState<EntryDiagnosis | null>(() => readPendingEntry());
  const [wizKey, setWizKey] = useState(0);

  useEffect(() => {
    document.title = "Zjistěte, co už umíte | micek.academy";
    window.scrollTo(0, 0);
    // Přihlášený uživatel má diagnostiku v aplikaci.
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate("/diagnostika", { replace: true });
    });
  }, [navigate]);

  const finish = (answers: EntryDiagnosis["answers"]) => {
    const d: EntryDiagnosis = { answers, createdAt: new Date().toISOString() };
    savePendingEntry(d);
    setResult(d);
    const r = entryResult(answers);
    track("public_diagnosis_done", { can: r.can.length, talent: r.talent?.top.id ?? null, goal: answers.goal ?? null });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader onStart={() => (setResult(null), setWizKey((k) => k + 1))} />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
        {result ? (
          <>
            <Teaser d={result} />
            <button
              type="button"
              onClick={() => (setResult(null), setWizKey((k) => k + 1))}
              className="mt-6 text-sm font-semibold text-muted-foreground hover:text-foreground"
            >
              Vyplnit znovu
            </button>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-leaf-700">Vstupní diagnostika zdarma · asi 4 minuty</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Bez registrace. Krátký výsledek uvidíte hned, podrobné vyhodnocení po bezplatné registraci.
            </p>
            <DiagnosisWizard
              key={wizKey}
              initial={EMPTY_ENTRY}
              finishLabel="Ukázat výsledek"
              onFinish={finish}
              onBack={() => navigate("/")}
            />
          </>
        )}
      </main>
      <Footer variant="full" />
    </div>
  );
};

export default PublicDiagnosisPage;
