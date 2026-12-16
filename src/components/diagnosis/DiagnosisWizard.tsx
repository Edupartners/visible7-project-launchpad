import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  EntryAnswers,
  GOALS,
  HOURS,
  SKILL_AREAS,
  SkillLevel,
  TALENT_PAIRS,
  TalentId,
  WANTS,
  WHYS,
  WHY_MAX,
  goalOf,
} from "@/lib/entryDiagnosis";

const SKILL_CHOICES: { id: SkillLevel; label: string; on: string }[] = [
  { id: "umim", label: "Umím", on: "border-leaf-600 bg-leaf-600 text-white" },
  { id: "trochu", label: "Trochu", on: "border-amber-500 bg-amber-100 text-amber-950" },
  { id: "ne", label: "Ještě ne", on: "border-slate-400 bg-slate-100 text-slate-900" },
];

const STEP_TITLES = [
  "Váš cíl",
  "Co byste rádi dělali",
  "Co vás baví",
  "Co už umíte",
  "Kolik máte času",
  "Proč do toho jít",
];
/** Kroky s vlastním posunem (dvojice a dovednosti se posouvají samy) */
const S = { goal: 0, want: 1, talent: 2, skills: 3, hours: 4, why: 5 } as const;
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

/** Dovednosti jedna po druhé jako kartičky. Po výběru se sama posune dál, nahoře roste barevný pruh. */
const SkillStep = ({
  skills,
  onPick,
  onDone,
}: {
  skills: Record<string, SkillLevel>;
  onPick: (id: string, v: SkillLevel) => void;
  onDone: () => void;
}) => {
  const first = SKILL_AREAS.findIndex((s) => !skills[s.id]);
  const [i, setI] = useState(first === -1 ? SKILL_AREAS.length - 1 : first);
  const s = SKILL_AREAS[i];
  const can = SKILL_AREAS.filter((x) => skills[x.id] === "umim").length;
  const some = SKILL_AREAS.filter((x) => skills[x.id] === "trochu").length;
  const pick = (v: SkillLevel) => {
    onPick(s.id, v);
    if (i < SKILL_AREAS.length - 1) setTimeout(() => setI(i + 1), 200);
    else setTimeout(onDone, 300);
  };
  const seg = (id: string) =>
    skills[id] === "umim"
      ? "bg-leaf-600"
      : skills[id] === "trochu"
        ? "bg-amber-400"
        : skills[id] === "ne"
          ? "bg-slate-300"
          : "bg-muted";
  return (
    <div className="mt-8">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Zvládnete to už teď?</h1>
      <p className="mt-2 text-muted-foreground">
        Tohle je všechno, co ke spuštění potřebujete. Klikejte rychle, první pocit stačí.
      </p>
      <div className="mt-6 flex gap-1" aria-hidden="true">
        {SKILL_AREAS.map((x, k) => (
          <span
            key={x.id}
            className={`h-2 flex-1 rounded-full transition-colors ${seg(x.id)} ${k === i ? "ring-2 ring-primary ring-offset-1" : ""}`}
          />
        ))}
      </div>
      <p className="mt-2 flex justify-between text-sm" aria-live="polite">
        <span className="font-semibold text-leaf-700">
          {i + 1} z {SKILL_AREAS.length}
        </span>
        <span className="text-muted-foreground">
          Umíte {can}
          {some > 0 && ` · trochu ${some}`}
        </span>
      </p>
      <div
        key={s.id}
        className="mt-3 animate-in fade-in slide-in-from-right-4 rounded-3xl motion-reduce:animate-none border-2 border-border bg-card p-6 sm:p-8"
      >
        <p className="text-sm font-semibold text-muted-foreground">Brána {s.gate}</p>
        <p className="mt-2 text-xl font-bold leading-snug sm:text-2xl">{s.label}</p>
        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
          {SKILL_CHOICES.map((c) => {
            const on = skills[s.id] === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => pick(c.id)}
                className={`flex h-16 items-center justify-center rounded-2xl border-2 text-base font-bold transition-transform active:scale-95 sm:h-20 sm:text-lg ${
                  on ? c.on : "border-border bg-background hover:border-primary/50"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>
      {i > 0 && (
        <button
          type="button"
          onClick={() => setI(i - 1)}
          className="mt-4 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          ‹ Předchozí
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
  // Starší diagnostika bez cíle: předvyplníme ho podle zvolené cesty.
  const [a, setA] = useState<EntryAnswers>(() => ({
    ...initial,
    goal: initial.goal ?? (initial.want ? goalOf(initial) : undefined),
  }));
  const set = <K extends keyof EntryAnswers>(k: K, v: EntryAnswers[K]) => setA((p) => ({ ...p, [k]: v }));
  const answered = SKILL_AREAS.filter((s) => a.skills[s.id]).length;
  const talentDone = Object.keys(a.talent ?? {}).length === TALENT_PAIRS.length;
  const why = a.why ?? [];
  const canNext =
    step === S.goal
      ? Boolean(a.goal)
      : step === S.want
        ? Boolean(a.want)
        : step === S.talent
          ? talentDone
          : step === S.skills
            ? answered === SKILL_AREAS.length
            : step === S.hours
              ? Boolean(a.hours)
              : why.length > 0;
  const toggleWhy = (id: string) =>
    set("why", why.includes(id) ? why.filter((x) => x !== id) : why.length < WHY_MAX ? [...why, id] : why);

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

      {step === S.goal && (
        <div className="mt-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Co chcete mít za 3 měsíce?</h1>
          <p className="mt-2 text-muted-foreground">
            Podle toho vám na konci ukážeme vaši cestu. Změnit ji můžete kdykoli.
          </p>
          <div className="mt-5 grid gap-3">
            {GOALS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setA((p) => ({ ...p, goal: g.id, level: g.level }))}
                className={choiceCls(a.goal === g.id)}
              >
                <span className="text-lg font-bold">{g.label}</span>
                <span className="text-muted-foreground">{g.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === S.why && (
        <div className="mt-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Proč do toho chcete jít?</h1>
          <p className="mt-2 text-muted-foreground">
            Vyberte nejvýš {WHY_MAX} důvody. Až to bude těžké, připomenou vám, proč jste začali.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {WHYS.map((w) => {
              const on = why.includes(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  aria-pressed={on}
                  disabled={!on && why.length >= WHY_MAX}
                  onClick={() => toggleWhy(w.id)}
                  className={`${choiceCls(on)} disabled:opacity-40`}
                >
                  <span className="font-bold">{w.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === S.want && (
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

      {step === S.talent && (
        <TalentStep
          choices={a.talent ?? {}}
          onPick={(i, t) => set("talent", { ...(a.talent ?? {}), [i]: t })}
          onDone={() => (setStep(S.skills), window.scrollTo({ top: 0 }))}
        />
      )}

      {step === S.skills && (
        <SkillStep
          skills={a.skills}
          onPick={(id, v) => set("skills", { ...a.skills, [id]: v })}
          onDone={() => (setStep(S.hours), window.scrollTo({ top: 0 }))}
        />
      )}

      {step === S.hours && (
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
        {step !== S.talent && step !== S.skills && (
          <Button
            disabled={!canNext}
            onClick={() =>
              step === LAST ? onFinish({ ...a, idea: a.idea.trim() }) : (setStep(step + 1), window.scrollTo({ top: 0 }))
            }
            className="h-12 px-6 text-base font-bold"
          >
            {step === LAST ? finishLabel : "Další"} <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        )}
      </div>
    </section>
  );
};
