import { useEffect, useMemo, useRef, useState } from "react";
import { DiagnosisDraftNote } from "@/components/diagnosis/DiagnosisDraftNote";
import { GateGuideProvider, GuideStep, GuideStepBlock } from "@/components/guide/GateGuide";
import { useNavigate } from "react-router-dom";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Circle,
  Lightbulb,
  Minus,
  Package,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wand2,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSupabaseProgress } from "@/hooks/useSupabaseProgress";
import { PhaseCelebration } from "@/components/PhaseCelebration";
import { AdvisorsInline } from "@/components/AdvisorsInline";
import {
  EMPTY_ERRC,
  ErrcItem,
  ErrcMatrix,
  ErrcQuadrant,
  VISION_KEYS,
  VisionBasics,
  errcTexts,
} from "@/lib/projectData";
import { MethodFigures } from "@/components/MethodFigures";

interface VisionPhaseProps {
  onComplete: () => void;
  onBack: () => void;
}

const QUADRANTS: {
  key: ErrcQuadrant;
  title: string;
  question: string;
  placeholder: string;
  icon: typeof Minus;
  tone: string;
}[] = [
  {
    key: "eliminate",
    title: "Eliminovat",
    question: "Co trh považuje za samozřejmé, ale vy to vůbec nabízet nebudete?",
    placeholder: "např. kamenná pobočka",
    icon: X,
    tone: "text-red-600 bg-red-500/10",
  },
  {
    key: "reduce",
    title: "Snížit",
    question: "Co nabídnete výrazně méně než konkurence?",
    placeholder: "např. délka lekce",
    icon: ArrowDown,
    tone: "text-orange-600 bg-orange-500/10",
  },
  {
    key: "raise",
    title: "Zvýšit",
    question: "Co uděláte výrazně lépe než konkurence?",
    placeholder: "např. praktičnost",
    icon: ArrowUp,
    tone: "text-blue-600 bg-blue-500/10",
  },
  {
    key: "create",
    title: "Vytvořit",
    question: "Co přinesete úplně nového, co na trhu není?",
    placeholder: "např. týdenní plán jídel",
    icon: Plus,
    tone: "text-emerald-600 bg-emerald-500/10",
  },
];

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(Number.isFinite(n) ? n : 0)));
const newId = () => Math.random().toString(36).slice(2, 10);

const defaultsFor = (q: ErrcQuadrant): Omit<ErrcItem, "id" | "text"> => {
  switch (q) {
    case "eliminate":
      return { lowCost: 50, premium: 75, mine: 0 };
    case "reduce":
      return { lowCost: 50, premium: 75, mine: 25 };
    case "raise":
      return { lowCost: 25, premium: 50, mine: 100 };
    case "create":
      return { lowCost: 0, premium: 0, mine: 75 };
  }
};

/** Stupnice místo čísel 0–100 (ukládá se dál číslo, graf se nemění). */
const LEVELS = [
  { v: 0, label: "Nic" },
  { v: 25, label: "Málo" },
  { v: 50, label: "Středně" },
  { v: 75, label: "Hodně" },
  { v: 100, label: "Nejvíc" },
] as const;
const nearestLevel = (n: number) => Math.round(clamp(n) / 25) * 25;

const ScaleRow = ({
  who,
  value,
  locked,
  mine,
  onChange,
}: {
  who: string;
  value: number;
  locked: boolean;
  mine?: boolean;
  onChange: (v: number) => void;
}) => (
  <div className="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:items-center sm:gap-2">
    <span className={`truncate text-xs ${mine ? "font-bold text-leaf-700" : "text-muted-foreground"}`} title={who}>
      {who}
    </span>
    {locked ? (
      <span className="text-xs text-muted-foreground">Nic (tak to v tomto políčku má být)</span>
    ) : (
      <div className="grid grid-cols-5 gap-1" role="radiogroup" aria-label={who}>
        {LEVELS.map((l) => {
          const on = nearestLevel(value) === l.v;
          return (
            <button
              key={l.v}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(l.v)}
              className={`h-8 rounded-md px-0.5 text-[11px] font-semibold transition-colors ${
                on
                  ? mine
                    ? "bg-leaf-600 text-white"
                    : "bg-primary text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
            >
              {l.label}
            </button>
          );
        })}
      </div>
    )}
  </div>
);

/** Kontrola logiky kvadrantu: Snížit = méně než konkurence, Zvýšit = víc. */
const errcWarning = (q: ErrcQuadrant, i: ErrcItem) => {
  if (q === "reduce" && i.mine >= Math.max(i.lowCost, i.premium))
    return "U Snížit má být vaše hodnota nižší než u konkurence.";
  if (q === "raise" && i.mine <= Math.min(i.lowCost, i.premium))
    return "U Zvýšit má být vaše hodnota vyšší než u konkurence.";
  return null;
};

/** Pole, které je v daném kvadrantu dané metodikou a nedá se měnit. */
const isLocked = (q: ErrcQuadrant, field: "lowCost" | "premium" | "mine") =>
  (q === "eliminate" && field === "mine") || (q === "create" && field !== "mine");

const SectionHeader = ({
  icon: Icon,
  step,
  title,
  subtitle,
}: {
  icon: typeof Users;
  step: number;
  title: string;
  subtitle: string;
}) => (
  <div className="mb-5 flex items-start gap-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
      <Icon className="h-5 w-5" />
    </div>
    <div>
      <p className="text-sm font-semibold text-muted-foreground">Krok {step}</p>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </div>
  </div>
);

const Field = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium text-foreground">{label}</label>
    {children}
    {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
  </div>
);

const shorten = (s: string, n = 16) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Položka ERRC o ceně (Cena, Cena opravy…) patří na začátek hodnotové křivky. */
const isPrice = (t: string) => /^cen(a|y|e|u|ou)?\b/i.test(t.normalize("NFD").replace(/\p{M}/gu, "").trim());

export const VisionPhase = ({ onComplete }: VisionPhaseProps) => {
  const navigate = useNavigate();
  const [basics, setBasics] = useSupabaseProgress<VisionBasics>(VISION_KEYS.basics, {
    name: "",
    slogan: "",
    customer: "",
    problem: "",
    offering: "",
  });
  const [errc, setErrc, { loading: errcLoading }] = useSupabaseProgress<ErrcMatrix>(VISION_KEYS.errc, EMPTY_ERRC);
  const [legacyErrc, , { loading: legacyLoading }] = useSupabaseProgress<Record<ErrcQuadrant, string[]> | null>(
    "vision_errc_data",
    null,
  );
  const [usp, setUsp] = useSupabaseProgress<string>(VISION_KEYS.usp, "");
  const [celebrate, setCelebrate] = useState(false);
  const migrated = useRef(false);

  // Převzetí položek ze starší verze matice (jen texty, hodnoty výchozí).
  useEffect(() => {
    if (migrated.current || errcLoading || legacyLoading) return;
    migrated.current = true;
    if (!legacyErrc) return;
    const empty = QUADRANTS.every((q) => (errc[q.key] ?? []).length === 0);
    if (!empty) return;
    const converted = Object.fromEntries(
      QUADRANTS.map((q) => [
        q.key,
        (legacyErrc[q.key] ?? [])
          .filter((t) => typeof t === "string" && t.trim())
          .map((t) => ({ id: newId(), text: t.trim(), ...defaultsFor(q.key) })),
      ]),
    ) as ErrcMatrix;
    if (QUADRANTS.some((q) => converted[q.key].length > 0)) setErrc(converted);
  }, [errcLoading, legacyLoading, legacyErrc, errc, setErrc]);

  const setBasic = (field: keyof VisionBasics, value: string) => setBasics((prev) => ({ ...prev, [field]: value }));

  const lowName = basics.lowCostName?.trim() ? shorten(basics.lowCostName.trim(), 22) : "Levná konkurence";
  const premName = basics.premiumName?.trim() ? shorten(basics.premiumName.trim(), 22) : "Prémiová konkurence";

  const addItem = (q: ErrcQuadrant) =>
    setErrc((prev) => ({ ...prev, [q]: [...(prev[q] ?? []), { id: newId(), text: "", ...defaultsFor(q) }] }));

  const updateItem = (q: ErrcQuadrant, id: string, patch: Partial<ErrcItem>) =>
    setErrc((prev) => ({ ...prev, [q]: (prev[q] ?? []).map((i) => (i.id === id ? { ...i, ...patch } : i)) }));

  const removeItem = (q: ErrcQuadrant, id: string) =>
    setErrc((prev) => ({ ...prev, [q]: (prev[q] ?? []).filter((i) => i.id !== id) }));

  const curve = useMemo(
    () =>
      QUADRANTS.flatMap((q) =>
        (errc[q.key] ?? [])
          .filter((i) => i.text.trim())
          .map((i) => ({
            name: shorten(i.text.trim()),
            full: `${q.title}: ${i.text.trim()}`,
            ocean: q.key === "raise" || q.key === "create",
            "Low-cost konkurence": q.key === "create" ? 0 : i.lowCost,
            "Prémiová konkurence": q.key === "create" ? 0 : i.premium,
            "Můj projekt": q.key === "eliminate" ? 0 : i.mine,
          })),
      )
        // Hodnotová křivka začíná vždy cenou (položka „Cena…“), pak ostatní faktory, na konci to, co vytváříte.
        .sort((a, b) => Number(isPrice(b.name)) - Number(isPrice(a.name)))
        .map((p, x) => ({ ...p, x })),
    [errc],
  );
  // Modrý oceán = souvislý úsek položek Zvýšit a Vytvořit (v matici jdou za sebou).
  const ocean = useMemo(() => {
    const xs = curve.filter((p) => p.ocean).map((p) => p.x);
    return xs.length ? { from: Math.min(...xs) - 0.45, to: Math.max(...xs) + 0.45 } : null;
  }, [curve]);

  const suggestUsp = () => {
    const created = errcTexts(errc, "create");
    const raised = errcTexts(errc, "raise");
    const parts = [
      basics.customer?.trim() ? `Pro ${basics.customer.trim()}` : "",
      basics.offering?.trim() ? `nabízíme ${basics.offering.trim()}` : "",
    ].filter(Boolean);
    const diff = [...created, ...raised].slice(0, 3);
    const draft = `${parts.join(", ")}${parts.length ? "." : ""}${diff.length ? ` Na rozdíl od konkurence: ${diff.join(", ")}.` : ""}`;
    setUsp(draft.trim());
  };

  const checks = useMemo(() => {
    const named = curve.length;
    const diffFrom = (key: "Low-cost konkurence" | "Prémiová konkurence") =>
      curve.filter((c) => Math.abs(c["Můj projekt"] - c[key]) >= 20).length;
    return [
      {
        label: "Víte, komu prodáváte a jaký má problém",
        ok: (basics.customer ?? "").trim().length >= 10 && (basics.problem ?? "").trim().length >= 10,
        required: true,
      },
      {
        label: "Víte, s kým se srovnáváte (levná i prémiová konkurence)",
        ok: (basics.lowCostName ?? "").trim().length > 1 && (basics.premiumName ?? "").trim().length > 1,
        required: true,
      },
      {
        label: "Víte, co prodáváte, a projekt má název",
        ok: (basics.offering ?? "").trim().length >= 5 && basics.name.trim().length > 0,
        required: true,
      },
      { label: "Něco přinášíte úplně nového (Vytvořit)", ok: errcTexts(errc, "create").length > 0, required: true },
      {
        label: "Něco vynecháváte nebo snižujete. Bez toho modrý oceán nevznikne.",
        ok: errcTexts(errc, "eliminate").length + errcTexts(errc, "reduce").length > 0,
        required: false,
      },
      {
        label: "Vaše křivka se liší od low-cost i prémiové konkurence (aspoň ve 2 bodech o 20+)",
        ok: named > 0 && diffFrom("Low-cost konkurence") >= 2 && diffFrom("Prémiová konkurence") >= 2,
        required: false,
      },
      { label: "Máte napsané USP", ok: usp.trim().length >= 20, required: true },
    ];
  }, [basics, errc, usp, curve]);

  const done = checks.filter((c) => c.ok).length;
  const canFinish = checks.filter((c) => c.required).every((c) => c.ok);

  const finish = () => {
    onComplete();
    setCelebrate(true);
  };

  const guideSteps: GuideStep[] = [
    {
      id: "komu",
      title: "Kdo je váš zákazník a co ho trápí",
      time: "10–15 minut",
      think: true,
      explain: [
        "Tomu se říká persona. Vezměte jednoho konkrétního člověka, který si od vás koupí. Kolik mu je, čím se živí, v jaké je situaci a co ho trápí.",
        "Nepište „všichni“ ani „každý, kdo…“. Kdo prodává všem, neprodá nikomu. Klidně ho pojmenujte, ať si ho umíte představit.",
        "Do druhého pole napište, jaký problém dnes má. Jeho slovy, tak jak by si postěžoval kamarádovi.",
      ],
      example: [
        [
          "Zákazník",
          "Petr, 38 let, pracuje v kanceláři, o víkendech jezdí na kole. Drobné opravy by si rád udělal sám, ale nemá na to čas.",
        ],
        [
          "Problém",
          "Chce si posunout sedlovku. Na YouTube hodinu hledá video přesně pro své kolo a pak ještě shání správný díl.",
        ],
      ],
      doneWhen: "obě pole jsou vyplněná (aspoň jedna věta).",
      done: checks[0].ok,
    },
    {
      id: "co",
      title: "Co prodáváte a jak se to jmenuje",
      time: "5–10 minut",
      explain: [
        "Popište jednou dvěma větami, co zákazníkovi nabídnete. Produkt, službu, kurz, aplikaci. Tak, aby to pochopila i vaše babička.",
        "Dejte projektu pracovní název. Nemusí být konečný, jde jen o to, abyste o projektu mohli mluvit. Slogan klidně doplňte až na konci.",
      ],
      example: [
        [
          "Co prodávám",
          "Krátká videa, jak si sám opravit a seřídit kolo. Pod každým videem odkaz na správný díl, třeba v Decathlonu.",
        ],
        ["Název", "WeSportly"],
        ["Slogan", "Opravte si kolo za 5 minut."],
      ],
      doneWhen: "je vyplněné, co prodáváte, a projekt má název.",
      done: checks[2].ok,
    },
    {
      id: "errc",
      title: "Čím budete jiní než konkurence (matice ERRC)",
      time: "20–30 minut",
      think: true,
      explain: [
        "Najděte dva konkurenty. Ten levný je způsob, jak zákazník problém řeší dnes nejlevněji (často zdarma). Ten prémiový je nejdražší a nejkvalitnější řešení.",
        "Pak u vlastností, na kterých zákazníkovi záleží, rozhodněte, co udělá váš projekt jinak: co úplně vynecháte (Eliminovat), co uberete (Snížit), co přidáte (Zvýšit) a co úplně nového vytvoříte (Vytvořit).",
        "Nejdůležitější je políčko Vytvořit. To je důvod, proč si zákazník vybere právě vás.",
      ],
      example: [
        ["Levná konkurence", "YouTube: zdarma, ale hledání trvá dlouho a video nemusí sedět na vaše kolo."],
        ["Prémiová konkurence", "Cykloservis: spolehlivé, ale drahé a čeká se několik dní."],
        ["Eliminovat", "dlouhé hledání správného videa"],
        ["Snížit", "délku videa na 3–5 minut"],
        ["Zvýšit", "přesnost návodu pro konkrétní typ kola"],
        ["Vytvořit", "odkaz na přesně ten díl, který potřebujete, hned pod videem"],
        ["Jak hodnotit (Snížit: délka videa)", "YouTube Hodně · Cykloservis Nic · Vy Málo"],
        ["Jak hodnotit (Vytvořit: odkaz na díl)", "konkurence Nic (dáno) · Vy Nejvíc"],
      ],
      doneWhen: "máte pojmenované oba konkurenty a aspoň jednu položku ve Vytvořit.",
      done: checks[1].ok && checks[3].ok,
    },
    {
      id: "krivka",
      title: "Podívejte se na svou hodnotovou křivku",
      time: "5 minut",
      explain: [
        "Tady nic nevyplňujete. Graf se nakreslil sám z matice nad ním.",
        "Vaše křivka je zelená. Podívejte se, jestli vede jinudy než obě konkurence. Modrý obdélník ukazuje místo, kde jste jiní: tam je váš modrý oceán.",
        "Když se zelená křivka kryje s konkurencí, vraťte se o krok zpět a přidejte něco do Zvýšit nebo Vytvořit.",
      ],
      example: [
        [
          "Co je vidět",
          "WeSportly je výš než YouTube u přesnosti návodu a u nákupu dílu, a přitom levnější a rychlejší než servis.",
        ],
      ],
      doneWhen: "v grafu je vidět vaše křivka (stačí aspoň jedna položka v matici).",
      done: curve.length > 0,
    },
    {
      id: "usp",
      title: "Napište své USP jednou větou",
      time: "10–15 minut",
      think: true,
      explain: [
        "USP je jedna věta, proč si zákazník má koupit právě od vás. Ne seznam vlastností, ale co získá.",
        "Odpovězte v ní: komu, jaký výsledek, jak rychle, s jakou námahou. Vyjděte z políček Vytvořit a Zvýšit.",
        "Nevíte si rady? Klikněte na „Sestavit koncept z mých odpovědí“ a pak ho přepište vlastními slovy.",
      ],
      example: [
        ["USP", "Opravte si kolo sami za 5 minut: krátké video přesně pro váš problém a hned pod ním správný díl."],
      ],
      doneWhen: "USP má aspoň jednu celou větu.",
      done: checks[6].ok,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-12 sm:px-6 lg:px-8">
      <DiagnosisDraftNote part="vision" gate={1} />
      {celebrate && (
        <PhaseCelebration
          gate={1}
          title="Strategie modrého oceánu je hotová"
          message="Zákazník, matice ERRC i USP se vám samy propíšou do Lean Canvasu."
          nextLabel="Pokračovat na Ideaci"
          onNext={() => navigate("/ideation")}
          onHome={() => navigate("/home")}
        />
      )}

      <Card className="card-apple p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Brána 1 ze 7</p>
            <h2 className="text-2xl font-bold text-foreground">Strategie modrého oceánu</h2>
            <p className="text-sm text-muted-foreground">Najděte místo na trhu mezi levnou a prémiovou konkurencí.</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary">
              {done}/{checks.length}
            </p>
            <p className="text-xs text-muted-foreground">splněno</p>
          </div>
        </div>
      </Card>

      <GateGuideProvider gate={1} steps={guideSteps}>
        {/* Úvod: modrý oceán = přidaná hodnota, USP */}
        <Card className="card-apple p-6">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <Lightbulb className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold">Modrý oceán = víc hodnoty, ne nižší cena</h3>
          </div>
          <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
            <p>
              Modrý oceán neznamená být levnější. Znamená{" "}
              <strong className="text-foreground">přidat zákazníkovi tolik hodnoty</strong>, že vás přestane srovnávat s
              konkurencí. Kdo soutěží cenou, vždycky narazí na někoho, kdo je ochotný prodělávat víc.
            </p>

            <div>
              <p className="mb-2 font-medium text-foreground">
                Kde hodnota vzniká (rovnice hodnoty podle Alexe Hormoziho)
              </p>
              <div className="rounded-xl border border-border/60 p-4">
                <div className="flex flex-col items-center gap-1 text-center text-foreground">
                  <span className="font-semibold">Vysněný výsledek × Jistota, že ho dosáhnu</span>
                  <span className="h-px w-full max-w-sm bg-foreground/40" />
                  <span className="font-semibold">Čas do výsledku × Úsilí a oběti</span>
                </div>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  <li>
                    <strong className="text-foreground">↑ Výsledek:</strong> co přesně zákazník získá, ne co dostane do
                    ruky.
                  </li>
                  <li>
                    <strong className="text-foreground">↑ Jistota:</strong> proč tomu má věřit: postup, záruka, důkazy.
                  </li>
                  <li>
                    <strong className="text-foreground">↓ Čas:</strong> jak rychle uvidí první výsledek.
                  </li>
                  <li>
                    <strong className="text-foreground">↓ Úsilí:</strong> co za něj uděláte vy, aby nemusel on.
                  </li>
                </ul>
              </div>
              <p className="mt-2">
                V ERRC matici to funguje stejně: <strong className="text-foreground">Eliminovat a Snížit</strong> ubírá
                zákazníkovi čas, úsilí a zbytečné náklady,{" "}
                <strong className="text-foreground">Zvýšit a Vytvořit</strong> přidává výsledek a jistotu.
              </p>
            </div>

            <p>
              <strong className="text-foreground">USP</strong> je pak jedna věta, ze které je jasné, jakou hodnotu
              zákazník dostane: jaký výsledek, jak rychle, s jakou námahou a proč to vyjde. Ne seznam vlastností.
            </p>

            <div className="rounded-xl bg-muted/60 p-4">
              <p className="mb-1 font-medium text-foreground">Příklad: online kurz vaření pro pracující rodiče</p>
              <p>
                Výsledek: domácí večeře pro celou rodinu každý den. Jistota: hotový týdenní plán a nákupní seznam. Čas:
                30 minut. Úsilí: nic nevymýšlí. Kurz proto vynechá exotické suroviny a dlouhé lekce a přidá plán jídel.
              </p>
              <p className="mt-2 italic text-foreground">
                „Večeře pro celou rodinu za 30 minut. Bez vymýšlení, s plánem a nákupním seznamem na celý týden.“
              </p>
            </div>
          </div>
        </Card>

        <GuideStepBlock id="komu">
          {/* Krok 1: Komu */}
          <Card className="card-apple p-6">
            <SectionHeader icon={Users} step={1} title="Komu" subtitle="Nejdřív zákazník, teprve potom produkt." />
            <div className="space-y-4">
              <Field label="Kdo je váš zákazník?" hint="Co nejkonkrétněji: kdo to je, v jaké je situaci.">
                <Textarea
                  value={basics.customer ?? ""}
                  onChange={(e) => setBasic("customer", e.target.value)}
                  placeholder="např. pracující rodiče s malými dětmi, kteří chtějí vařit doma"
                  className="min-h-[80px] rounded-xl"
                />
              </Field>
              <Field label="Jaký problém řeší?" hint="Co ho dnes trápí nebo co mu chybí.">
                <Textarea
                  value={basics.problem ?? ""}
                  onChange={(e) => setBasic("problem", e.target.value)}
                  placeholder="např. nemají čas vymýšlet jídla a nakupovat, končí u polotovarů"
                  className="min-h-[80px] rounded-xl"
                />
              </Field>
            </div>
          </Card>
        </GuideStepBlock>

        <GuideStepBlock id="co">
          {/* Krok 2: Co prodávám */}
          <Card className="card-apple p-6">
            <SectionHeader
              icon={Package}
              step={2}
              title="Co prodávám"
              subtitle="Produkt nebo služba, název a slogan."
            />
            <div className="space-y-4">
              <Field label="Co prodáváte?" hint="Jednou dvěma větami. Počítáme s online podnikáním.">
                <Textarea
                  value={basics.offering ?? ""}
                  onChange={(e) => setBasic("offering", e.target.value)}
                  placeholder="např. online kurz vaření s týdenními plány jídel"
                  className="min-h-[70px] rounded-xl"
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Název projektu">
                  <Input
                    value={basics.name}
                    onChange={(e) => setBasic("name", e.target.value)}
                    placeholder="Zadejte název vašeho projektu..."
                    className="h-11 rounded-xl"
                  />
                </Field>
                <Field label="Slogan" hint="Klidně později, až budete mít USP.">
                  <Input
                    value={basics.slogan}
                    onChange={(e) => setBasic("slogan", e.target.value)}
                    placeholder="např. Večeře za 30 minut"
                    className="h-11 rounded-xl"
                  />
                </Field>
              </div>
            </div>
          </Card>
        </GuideStepBlock>

        <GuideStepBlock id="errc">
          {/* Krok 3: ERRC */}
          <Card className="card-apple p-6">
            <SectionHeader
              icon={Target}
              step={3}
              title="ERRC matice"
              subtitle="Postavíte se vedle dvou konkrétních konkurentů a najdete místo, kde budete jiní než oba."
            />

            <div className="mb-5 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
              <p className="mb-2 font-medium text-foreground">Jak matici vyplnit</p>
              <ol className="list-decimal space-y-1.5 pl-5">
                <li>
                  <strong className="text-foreground">Pojmenujte dva konkurenty.</strong> Levnou konkurenci, tedy
                  nejlevnější způsob, jak zákazník svůj problém vyřeší dnes (často i zdarma). A prémiovou, tedy
                  nejdražší a nejkvalitnější řešení na trhu. Mezi nimi hledáte své místo.
                </li>
                <li>
                  <strong className="text-foreground">Napište, co zákazníci na trhu řeší.</strong> Cenu, kvalitu,
                  rychlost, osobní přístup… Každou věc dejte do kvadrantu podle toho, co s ní uděláte vy: vynecháte,
                  snížíte, zvýšíte, nebo ji přinesete nově.
                </li>
                <li>
                  <strong className="text-foreground">Ohodnoťte ji třemi čísly 0–100</strong>: kolik jí nabízí levná
                  konkurence, kolik prémiová a kolik vy. 0 = vůbec, 100 = maximum.
                </li>
              </ol>
              <p className="mt-3">
                Příklad: položka „osobní konzultace“. Levná konkurence (YouTube) 0, prémiová (kurz se šéfkuchařem) 90,
                vy 60. Výsledná křivka ukáže, jestli jste jen levnější kopie prémiového řešení, nebo opravdu něco
                jiného.
              </p>
            </div>

            <div className="mb-5 grid gap-4 sm:grid-cols-2">
              <Field label="Levná konkurence" hint="Kdo nebo co je nejlevnější alternativa?">
                <Input
                  value={basics.lowCostName ?? ""}
                  onChange={(e) => setBasic("lowCostName", e.target.value)}
                  placeholder="např. recepty zdarma na YouTube"
                  className="h-11 rounded-xl"
                />
              </Field>
              <Field label="Prémiová konkurence" hint="Kdo nebo co je nejdražší a nejkvalitnější řešení?">
                <Input
                  value={basics.premiumName ?? ""}
                  onChange={(e) => setBasic("premiumName", e.target.value)}
                  placeholder="např. kurz se šéfkuchařem"
                  className="h-11 rounded-xl"
                />
              </Field>
            </div>
            <p className="mb-4 rounded-xl border border-leaf-200 bg-leaf-50 p-3 text-sm">
              <b>Jak hodnotit:</b> napište položku (vlastnost, na které zákazníkovi záleží) a u každé klikněte, kolik
              toho dnes nabízí <b>{lowName}</b>, kolik <b>{premName}</b> a kolik nabídnete <b>vy</b>. Nic, málo,
              středně, hodně, nebo nejvíc. Předvyplněné hodnoty jen dolaďte.
            </p>
            <div className="grid gap-4 lg:grid-cols-2">
              {QUADRANTS.map((q) => {
                const Icon = q.icon;
                const items = errc[q.key] ?? [];
                return (
                  <div key={q.key} className="rounded-2xl border border-border/60 p-4">
                    <div className="mb-1 flex items-center gap-2">
                      <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${q.tone}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <h4 className="font-semibold">{q.title}</h4>
                    </div>
                    <p className="mb-3 text-xs text-muted-foreground">{q.question}</p>

                    <div className="space-y-3">
                      {items.map((item) => {
                        const warn = errcWarning(q.key, item);
                        return (
                          <div key={item.id} className="space-y-2 rounded-xl bg-muted/40 p-3">
                            <div className="flex items-center gap-1.5">
                              <Input
                                value={item.text}
                                onChange={(e) => updateItem(q.key, item.id, { text: e.target.value })}
                                placeholder={q.placeholder}
                                className="h-9 rounded-lg bg-background text-sm"
                                aria-label={`${q.title}: položka`}
                              />
                              <button
                                type="button"
                                onClick={() => removeItem(q.key, item.id)}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                                aria-label="Odebrat položku"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                            {(["lowCost", "premium", "mine"] as const).map((field) => (
                              <ScaleRow
                                key={field}
                                who={field === "lowCost" ? lowName : field === "premium" ? premName : "Vy"}
                                value={isLocked(q.key, field) ? 0 : item[field]}
                                locked={isLocked(q.key, field)}
                                mine={field === "mine"}
                                onChange={(v) => updateItem(q.key, item.id, { [field]: v })}
                              />
                            ))}
                            {warn && (
                              <p className="flex items-start gap-1.5 text-xs font-semibold text-amber-700">
                                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {warn}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <Button variant="ghost" size="sm" className="mt-2 w-full rounded-lg" onClick={() => addItem(q.key)}>
                      <Plus className="mr-1 h-4 w-4" />
                      Přidat
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Krok 4: Hodnotová křivka */}
        </GuideStepBlock>

        <GuideStepBlock id="krivka">
          <Card className="card-apple p-6">
            <SectionHeader
              icon={TrendingUp}
              step={4}
              title="Hodnotová křivka"
              subtitle="Kreslí se sama z matice. Vaše křivka je zelená. Modrý obdélník ukazuje, kde vedete jinudy než obě konkurence, tedy co zvyšujete a co přinášíte nového. To je váš modrý oceán."
            />
            {curve.length === 0 ? (
              <p className="rounded-xl bg-muted/60 p-6 text-center text-sm text-muted-foreground">
                Jakmile v matici pojmenujete první položky, objeví se tu křivka.
              </p>
            ) : (
              <div className="h-[340px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={curve} margin={{ top: 10, right: 24, left: -16, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="x"
                      type="number"
                      domain={[-0.6, Math.max(curve.length - 0.4, 0.4)]}
                      ticks={curve.map((p) => p.x)}
                      tickFormatter={(x: number) => curve[x]?.name ?? ""}
                      interval={0}
                      angle={-30}
                      textAnchor="end"
                      height={70}
                      tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      ticks={[0, 25, 50, 75, 100]}
                      tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    />
                    {ocean && (
                      <ReferenceArea
                        x1={ocean.from}
                        x2={ocean.to}
                        y1={0}
                        y2={100}
                        fill="#2563eb"
                        fillOpacity={0.08}
                        stroke="#2563eb"
                        strokeDasharray="6 4"
                        strokeWidth={1.5}
                        ifOverflow="extendDomain"
                        label={{
                          value: "Modrý oceán",
                          position: "insideTop",
                          fill: "#1d4ed8",
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      />
                    )}
                    <Tooltip labelFormatter={(_, p) => (p?.[0]?.payload as { full?: string })?.full ?? ""} />
                    <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 13 }} />
                    <Line
                      type="linear"
                      dataKey="Low-cost konkurence"
                      name={
                        basics.lowCostName?.trim()
                          ? `Levná: ${shorten(basics.lowCostName.trim(), 28)}`
                          : "Levná konkurence"
                      }
                      stroke="#94a3b8"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="linear"
                      dataKey="Prémiová konkurence"
                      name={
                        basics.premiumName?.trim()
                          ? `Prémiová: ${shorten(basics.premiumName.trim(), 28)}`
                          : "Prémiová konkurence"
                      }
                      stroke="#f59e0b"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="linear"
                      dataKey="Můj projekt"
                      stroke="#16a34a"
                      strokeWidth={4}
                      dot={{ r: 5, fill: "#16a34a" }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </GuideStepBlock>

        <GuideStepBlock id="usp">
          {/* Krok 5: USP */}
          <Card className="card-apple p-6">
            <SectionHeader
              icon={Sparkles}
              step={5}
              title="Moje USP"
              subtitle="Jedna věta: komu, jaký výsledek, jak rychle, s jakou námahou a proč to vyjde. Vycházejte z položek Vytvořit a Zvýšit."
            />
            <Textarea
              value={usp}
              onChange={(e) => setUsp(e.target.value)}
              placeholder="např. Večeře pro celou rodinu za 30 minut, s plánem na celý týden."
              className="min-h-[90px] rounded-xl"
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button variant="outline" className="rounded-xl" onClick={suggestUsp}>
                <Wand2 className="mr-2 h-4 w-4" />
                Sestavit koncept z mých odpovědí
              </Button>
              <p className="text-xs text-muted-foreground">Koncept je jen začátek. Přepište ho vlastními slovy.</p>
            </div>
          </Card>
        </GuideStepBlock>

        <MethodFigures ids={["04_errc", "05_mapa_oceanu", "06_mapa_uzitku", "11_hooked"]} />

        <AdvisorsInline
          phase={1}
          title="Probrat modrý oceán s poradcem"
          topic="Fáze 1 – Vize (strategie modrého oceánu)"
        />

        {/* Kontrola a dokončení */}
        <Card id="guide-finish" className="card-apple p-6">
          <h3 className="mb-1 text-lg font-semibold">Kontrola</h3>
          <p className="mb-4 text-sm text-muted-foreground">
            Povinné body odemknou další bránu. Doporučené body hlídají, aby šlo opravdu o modrý oceán. Vyhodnocení
            pomocí AI přibude v další verzi.
          </p>
          <ul className="space-y-2">
            {checks.map((c) => (
              <li key={c.label} className="flex items-start gap-2 text-sm">
                {c.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : c.required ? (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                )}
                <span className={c.ok ? "text-foreground" : "text-muted-foreground"}>
                  {c.label}
                  {!c.required && !c.ok && <span className="ml-1 text-xs text-amber-600">(doporučeno)</span>}
                </span>
              </li>
            ))}
          </ul>
          <Button className="btn-apple mt-6 h-12 w-full" disabled={!canFinish} onClick={finish}>
            {canFinish ? "Dokončit bránu 1 a otevřít bránu 2" : "Doplňte povinné body"}
          </Button>
        </Card>
      </GateGuideProvider>
    </div>
  );
};
