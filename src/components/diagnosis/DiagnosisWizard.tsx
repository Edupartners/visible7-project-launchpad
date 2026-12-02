import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  EntryAnswers,
  HOURS,
  LEVELS,
  SKILL_AREAS,
  SkillLevel,
  TALENT_PAIRS,
  TalentId,
  WANTS,
} from "@/lib/entryDiagnosis";

const SKILL_CHOICES: { id: SkillLevel; label: string; on: string }[] = [
  { id: "umim", label: "Umím", on: "border-leaf-600 bg-leaf-600 text-white" },
  { id: "trochu", label: "Trochu", on: "border-amber-500 bg-amber-100 text-amber-950" },
  { id: "ne", label: "Ještě ne", on: "border-slate-400 bg-slate-100 text-slate-900" },
];

const STEP_TITLES = ["Co byste rádi dělali", "Co vás baví", "Co už umíte", "Kolik máte času", "Vaše cesta"];
const LAST = STEP_TITLES.length - 1;

const choiceCls = (on: boolean) =>
  `flex w-full flex-col items-start rounded-2xl border-2 p-4 text-left transition-colors sm:p-5 ${
    on ? "border-primary bg-leaf-50" : "border-border bg-card hover:border-primary/50"
  }`;

/** Deset rychlých dvojic „co byste dělali raději“. Po výběru se sama posune na další. */
const TalentStep = ({
  choices,
  onPick,
  onDone,
}: {
  choices: Record<number, TalentId>;
  onPick: (i: number, t: TalentId) => void;
  onDone: () => void;
}) => {
  const first = TALENT_PAIRS.findIndex((_, i) => !choices[i]);
  const [i, setI] = useState(first === -1 ? TALENT_PAIRS.length - 1 : first);
  const pair = TALENT_PAIRS[i];
  const pick = (t: TalentId) => {
    onPick(i, t);
    if (i < TALENT_PAIRS.length - 1) setTimeout(() => setI(i + 1), 180);
    else setTimeout(onDone, 250);
  };
  return (
    <div className="mt-8">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Co byste dělali raději?</h1>
      <p className="mt-2 text-muted-foreground">
        Vyberte rychle, co je vám bližší. Teď neřešíme, co umíte, ale co vás baví. Správná odpověď neexistuje.
      </p>
      <p className="mt-6 text-sm font-semibold text-leaf-700" aria-live="polite">
        {i + 1} z {TALENT_PAIRS.length}
      </p>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {pair.map((o) => {
          const on = choices[i] === o.t;
          return (
            <button
              key={o.t}
              type="button"
              aria-pressed={on}
              onClick={() => pick(o.t)}
              className={`flex min-h-[7rem] items-center justify-center rounded-3xl border-2 p-5 text-center text-lg font-bold transition-colors ${
                on ? "border-primary bg-leaf-50" : "border-border bg-card hover:border-primary/50"
              }`}
            >
              {o.text}
            </button>
          );
        })}
      </div>
      {i > 0 && (
        <button
          type="button"
          onClick={() => setI(i - 1)}
          className="mt-4 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          ‹ Předchozí dvojice
        </button>
      )}
    </div>
  );
};

/** Otázky vstupní diagnostiky. Stejné pro veřejný test i pro přihlášené. */
export const DiagnosisWizard = ({
  initial,
  startStep = 0,
  finishLabel = "Ukázat mou mapu",
  onFinish,
  onBack,
}: {
  initial: EntryAnswers;
  startStep?: number;
  finishLabel?: string;
  onFinish: (a: EntryAnswers) => void;
  onBack: () => void;
}) => {
  const [step, setStep] = useState(startStep);
  const [a, setA] = useState<EntryAnswers>(initial);
  const set = <K extends keyof EntryAnswers>(k: K, v: EntryAnswers[K]) => setA((p) => ({ ...p, [k]: v }));
  const answered = SKILL_AREAS.filter((s) => a.skills[s.id]).length;
  const talentDone = Object.keys(a.talent ?? {}).length === TALENT_PAIRS.length;
  const canNext =
    step === 0
      ? Boolean(a.want)
      : step === 1
        ? talentDone
        : step === 2
          ? answered === SKILL_AREAS.length
          : step === 3
            ? Boolean(a.hours)
            : true;

  return (
    <section className="mx-auto max-w-3xl">
      <ol className="flex gap-2" aria-label="Kroky">
        {STEP_TITLES.map((t, i) => (
          <li key={t} className="flex-1">
            <span className={`block h-1.5 rounded-full ${i <= step ? "bg-primary" : "bg-muted"}`} />
            <span className={`mt-1 hidden text-xs sm:block ${i === step ? "font-semibold" : "text-muted-foreground"}`}>
              {t}
            </span>
          </li>
        ))}
      </ol>

      {step === 4 && (
        <div className="mt-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Kterou cestu si vyberete?</h1>
          <div className="mt-5 grid gap-3">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => set("level", l.id)}
                className={choiceCls(a.level === l.id)}
              >
                <span className="text-lg font-bold">{l.label}</span>
                <span className="text-muted-foreground">{l.text}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Cestu můžete kdykoli změnit.</p>
        </div>
      )}

      {step === 0 && (
        <div className="mt-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Co byste rádi dělali?</h1>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {WANTS.map((w) => (
              <button key={w.id} type="button" onClick={() => set("want", w.id)} className={choiceCls(a.want === w.id)}>
                <span className="font-bold">{w.label}</span>
                <span className="text-sm text-muted-foreground">{w.text}</span>
              </button>
            ))}
          </div>
          <label className="mt-6 block space-y-2">
            <span className="font-semibold">Máte už konkrétní nápad? (nepovinné)</span>
            <Textarea
              value={a.idea}
              onChange={(e) => set("idea", e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Klidně jednou větou. Je to jen pro vás, nikdo to nehodnotí."
            />
          </label>
        </div>
      )}

      {step === 1 && (
        <TalentStep
          choices={a.talent ?? {}}
          onPick={(i, t) => set("talent", { ...(a.talent ?? {}), [i]: t })}
          onDone={() => (setStep(2), window.scrollTo({ top: 0 }))}
        />
      )}

      {step === 2 && (
        <div className="mt-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Co z toho už umíte?</h1>
          <p className="mt-2 text-muted-foreground">
            Tohle je všechno, co ke spuštění potřebujete. Nic víc. ({answered} z {SKILL_AREAS.length})
          </p>
          <ul className="mt-5 divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
            {SKILL_AREAS.map((s) => (
              <li
                key={s.id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <span className="font-medium">{s.label}</span>
                <span className="flex shrink-0 gap-2" role="group" aria-label={s.label}>
                  {SKILL_CHOICES.map((c) => {
                    const on = a.skills[s.id] === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set("skills", { ...a.skills, [s.id]: c.id })}
                        className={`h-9 rounded-lg border-2 px-3 text-sm font-semibold ${
                          on ? c.on : "border-border bg-background hover:border-primary/50"
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {step === 3 && (
        <div className="mt-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Kolik času týdně můžete projektu dát?</h1>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {HOURS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => set("hours", h.id)}
                className={choiceCls(a.hours === h.id)}
              >
                <span className="text-lg font-bold">{h.label}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Stačí i málo, když je to pravidelně.</p>
        </div>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => (step === 0 ? onBack() : setStep(step - 1))}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Zpět
        </Button>
        <Button
          disabled={!canNext}
          onClick={() =>
            step === LAST ? onFinish({ ...a, idea: a.idea.trim() }) : (setStep(step + 1), window.scrollTo({ top: 0 }))
          }
          className="h-12 px-6 text-base font-bold"
        >
          {step === LAST ? finishLabel : "Další"} <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </section>
  );
};
