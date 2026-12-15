import { GateGuideProvider, GuideStep, GuideStepBlock } from "@/components/guide/GateGuide";
import { track } from "@/lib/track";
import { AI_NAME, AiMichalAvatar, AiMichalNote } from "@/components/AiMichal";
import { AiPrivacyNote } from "@/components/AiPrivacyNote";
import { useAccess } from "@/lib/access";
import { useEffect, useMemo, useState } from "react";
import { DiagnosisDraftNote } from "@/components/diagnosis/DiagnosisDraftNote";
import { Link, useNavigate } from "react-router-dom";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSupabaseProgress } from "@/hooks/useSupabaseProgress";
import { useProject } from "@/contexts/ProjectContext";
import { loadProjectKeys, loadVisionSummary } from "@/lib/projectData";
import {
  BASE_COSTS,
  BusinessCaseData,
  CostItem,
  CostKind,
  EMPTY_CASE,
  EMPTY_REVENUE,
  GROUP_COPY,
  HELP,
  revenueFieldsFor,
  Metrics,
  Rating,
  RevenueInputs,
  SCENARIOS,
  ScenarioId,
  computeMetrics,
  costsFromCanvas,
  groupOf,
  newId,
  ratingLabel,
  simulate,
} from "@/lib/businessCase";
import { AI_LIMITS, callAi, loadAiUsage } from "@/lib/ai";
import { supabase } from "@/integrations/visible7/client";
import { businessTypes } from "@/types/implementation";
import { PhaseCelebration } from "@/components/PhaseCelebration";
import { AdvisorsInline } from "@/components/AdvisorsInline";
import { PAUSAL_2026, TAX_FORMS, TaxForm, TaxRegimeAdvice } from "@/components/TaxRegimeAdvice";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Wallet,
} from "lucide-react";
import { downloadBusinessCaseExcel } from "@/lib/businessCaseExcel";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MethodFigures } from "@/components/MethodFigures";

interface BusinessCasePhaseProps {
  onComplete: () => void;
}

export interface CaseComment {
  summary: string;
  sensitivities: string[];
  toVerify: string[];
  nextSteps: string[];
}

const czk = (v: number) => `${Math.round(v).toLocaleString("cs-CZ")} Kč`;
const pct = (v: number | null) => (v === null ? "—" : `${(Math.round(v * 10) / 10).toLocaleString("cs-CZ")} %`);
const monthLabel = (m: number | null) => (m === null ? "přes 2 roky" : m === 0 ? "hned" : `${m}. měsíc`);

const RATING_STYLE: Record<Rating, string> = {
  dobre: "bg-emerald-100 text-emerald-800",
  hranice: "bg-amber-100 text-amber-900",
  spatne: "bg-red-100 text-red-800",
  nelze: "bg-secondary text-muted-foreground",
};

/** Nejčastější placené kanály k rychlému přidání do marketingu. */
/** Častě zapomínané měsíční náklady. */
const COMMON_MONTHLY = ["Sociální a zdravotní pojištění (OSVČ)", "Účetní", "Platební brána", "Vlastní odměna"];

const AD_CHANNELS = [
  "Google Ads",
  "Sklik",
  "Meta (Facebook a Instagram)",
  "ChatGPT Ads",
  "TikTok Ads",
  "Srovnávače zboží",
];

const KIND_COPY: Record<CostKind, { title: string; hint: string; unit: string }> = {
  jednorazove: {
    title: "Jednorázové náklady před spuštěním",
    hint: "Web, logo, první zásoba, natočení kurzu…",
    unit: "Kč celkem",
  },
  mesicni: {
    title: "Provoz",
    hint: "Hosting, nástroje, účetní, vaše odměna nebo externí pomoc… U každé položky zvolte, jestli platíte měsíčně, nebo ročně. Roční částku rozpočítáme na 12 měsíců.",
    unit: "Kč měsíčně",
  },
  rocni: {
    title: "Provoz",
    hint: "",
    unit: "Kč ročně",
  },
  marketing: {
    title: "Marketing",
    hint: "Rozpočet na kanály z Lean Canvasu. Je to předpověď. Skutečnou cenu za proklik a zákazníka zjistíte až testováním v bráně 5. Z rozpočtu se počítá PNO.",
    unit: "Kč měsíčně",
  },
};

/** Vysvětlivka „?“ – otevře se kliknutím i na mobilu. */
const InfoTip = ({ text, label }: { text: string; label: string }) => (
  <Popover>
    <PopoverTrigger asChild>
      <button
        type="button"
        aria-label={`Co znamená: ${label}`}
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border text-[11px] font-bold text-muted-foreground hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        ?
      </button>
    </PopoverTrigger>
    <PopoverContent className="max-w-xs text-sm leading-relaxed" side="top">
      <p className="mb-1 font-semibold">{label}</p>
      <p className="text-muted-foreground">{text}</p>
    </PopoverContent>
  </Popover>
);

interface CostHints {
  items: {
    id: string;
    low: number;
    typical: number;
    high: number;
    why: string;
    fit?: Fit;
    fitWhy?: string;
  }[];
  missing: { name: string; kind: CostKind; typical: number; why: string }[];
}

type Fit = "doporuceno" | "zvazit" | "nedoporuceno";

interface AutofillResult {
  revenue: AiAssumption[];
  items: CostHints["items"];
  missing: CostHints["missing"];
}

/** Barvy hodnocení položky: zelená = dává smysl, oranžová = zvážit, červená = nedává smysl. */
const FIT_STYLE: Record<Fit, { label: string; border: string; badge: string }> = {
  doporuceno: { label: "Doporučeno", border: "border-l-emerald-500", badge: "bg-emerald-100 text-emerald-800" },
  zvazit: { label: "Zvážit", border: "border-l-orange-400", badge: "bg-orange-100 text-orange-800" },
  nedoporuceno: { label: "Nedoporučeno", border: "border-l-red-500", badge: "bg-red-100 text-red-800" },
};

const KIND_SHORT: Record<CostKind, string> = {
  jednorazove: "jednorázově",
  mesicni: "měsíčně",
  rocni: "ročně",
  marketing: "marketing měsíčně",
};

export interface AiAssumption {
  field: keyof RevenueInputs;
  value: number;
  why: string;
}

/** Číselné pole s popiskem, vysvětlivkou a případným doporučením AI; prázdná hodnota = 0. */
const NumField = ({
  id,
  label,
  value,
  onChange,
  suffix,
  placeholder,
  help,
  suggestion,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  placeholder?: string;
  help?: string;
  suggestion?: AiAssumption;
}) => (
  <div>
    <div className="mb-1.5 flex items-center gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {help && <InfoTip text={help} label={label} />}
    </div>
    <span className="relative block">
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        value={value ? String(value) : ""}
        placeholder={placeholder}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value.replace(",", ".")) || 0))}
        className={suffix ? "pr-20" : ""}
      />
      {suffix && (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
          {suffix}
        </span>
      )}
    </span>
    {suggestion && (
      <div className="mt-2 rounded-xl border-l-2 border-primary bg-accent/60 p-3 text-sm">
        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold text-primary">
            AI doporučuje {suggestion.value.toLocaleString("cs-CZ")} {suffix}
          </p>
          {suggestion.value === value ? (
            <span className="text-xs font-semibold text-emerald-700">Použito</span>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="h-7 rounded-lg px-2.5"
              onClick={() => onChange(suggestion.value)}
            >
              Použít
            </Button>
          )}
        </div>
        <p className="mt-1 text-muted-foreground">{suggestion.why}</p>
      </div>
    )}
  </div>
);

const Stat = ({ label, value, note, help }: { label: string; value: string; note?: string; help: string }) => (
  <div className="rounded-xl bg-secondary/70 p-3 sm:p-4">
    <div className="flex items-start justify-between gap-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <InfoTip text={help} label={label} />
    </div>
    <p className="mt-1 whitespace-nowrap text-base font-bold tabular-nums sm:text-xl">{value}</p>
    {note && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
  </div>
);

const RatingPill = ({ rating }: { rating: Rating }) => (
  <span
    className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${RATING_STYLE[rating]}`}
  >
    {ratingLabel[rating]}
  </span>
);

export const BusinessCasePhase = ({ onComplete }: BusinessCasePhaseProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentProject, setBusinessType } = useProject();
  const access = useAccess();
  const projectId = currentProject?.id;
  const [data, setData, { loading }] = useSupabaseProgress<BusinessCaseData>("business_case", EMPTY_CASE);
  const [context, setContext] = useState<{
    customer: string;
    usp: string;
  } | null>(null);
  const [comment, setComment] = useState<CaseComment | null>(null);
  const [commentsUsed, setCommentsUsed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [assumptions, setAssumptions] = useState<AiAssumption[] | null>(null);
  const [assumptionsUsed, setAssumptionsUsed] = useState(0);
  const [busyAssumptions, setBusyAssumptions] = useState(false);
  const [costHints, setCostHints] = useState<CostHints | null>(null);
  const [costHintsUsed, setCostHintsUsed] = useState(0);
  const [busyCosts, setBusyCosts] = useState(false);
  const [autofillUsed, setAutofillUsed] = useState(0);
  const [busyAutofill, setBusyAutofill] = useState(false);

  const group = groupOf(currentProject?.business_type);
  const copy = GROUP_COPY[group];
  const revenueFields = revenueFieldsFor(group);
  const typeName = businessTypes.find((t) => t.id === currentProject?.business_type)?.name;

  // Převzetí řádků z Lean Canvasu (jen poprvé) a shrnutí fáze 1.
  useEffect(() => {
    if (loading || !projectId) return;
    let active = true;
    loadVisionSummary(projectId).then((v) => {
      if (active && v) setContext({ customer: v.basics.customer ?? "", usp: v.usp });
    });
    if (!data.prefilled && data.costs.length === 0) {
      loadProjectKeys(projectId, ["ideation_lean_canvas"]).then((raw) => {
        if (!active) return;
        const fromCanvas = costsFromCanvas(
          raw["ideation_lean_canvas"] as {
            costStructure?: string;
            channels?: string;
          } | null,
        );
        setData((prev) => ({
          ...prev,
          costs: fromCanvas.length ? fromCanvas : BASE_COSTS(),
          prefilled: true,
        }));
      });
    }
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, projectId]);

  useEffect(() => {
    if (!projectId) return;
    let active = true;
    setComment(null);
    setAssumptions(null);
    setCostHints(null);
    Promise.all([loadAiUsage(projectId, "3n"), loadAiUsage(projectId, "3"), loadAiUsage(projectId, "3a")]).then(
      ([costs, phase3, auto]) => {
        if (!active) return;
        setCostHintsUsed(costs.used.navrh);
        setCommentsUsed(phase3.used.vyhodnoceni);
        setComment(phase3.latest.vyhodnoceni as unknown as CaseComment | null);
        setAssumptionsUsed(phase3.used.navrh);
        setAutofillUsed(auto.used.navrh);
        // Vyplnění s AI má přednost – je to hlavní cesta; samostatné odhady ho doplňují.
        const a = auto.latest.navrh as unknown as AutofillResult | null;
        const ownAssumptions = (phase3.latest.navrh as unknown as { items?: AiAssumption[] } | null)?.items ?? null;
        const ownCosts = (costs.latest.navrh as unknown as CostHints | null) ?? null;
        setAssumptions(ownAssumptions ?? a?.revenue ?? null);
        setCostHints(ownCosts ?? (a ? { items: a.items ?? [], missing: a.missing ?? [] } : null));
      },
    );
    return () => {
      active = false;
    };
  }, [projectId]);

  const results = useMemo(() => {
    const out = {} as Record<ScenarioId, { metrics: Metrics; rows: ReturnType<typeof simulate> }>;
    for (const s of SCENARIOS) {
      const rows = simulate(group, data, s.factor);
      out[s.id] = { rows, metrics: computeMetrics(group, data, rows) };
    }
    return out;
  }, [group, data]);

  const current = results[data.scenario];
  const m = current.metrics;

  const setRevenue = (patch: Partial<RevenueInputs>) =>
    setData((prev) => ({ ...prev, revenue: { ...prev.revenue, ...patch } }));
  const updateCost = (id: string, patch: Partial<CostItem>) =>
    setData((prev) => ({
      ...prev,
      costs: prev.costs.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  const removeCost = (id: string) =>
    setData((prev) => ({
      ...prev,
      costs: prev.costs.filter((c) => c.id !== id),
    }));
  const addCost = (kind: CostKind) =>
    setData((prev) => ({
      ...prev,
      costs: [...prev.costs, { id: newId(), name: "", amount: 0, kind }],
    }));

  const hasRevenue = m.revenue12 > 0;
  const hasCosts = data.costs.some((c) => c.amount > 0);
  const checks = [
    {
      label: "Typ byznysu zvolený v bráně 2",
      ok: !!currentProject?.business_type,
      required: true,
    },
    {
      label: "Příjmy vyplněné (cena, objem a marže)",
      ok: hasRevenue && (data.revenue.grossMargin > 0 || group === "content"),
      required: true,
    },
    {
      label: "Alespoň jedna nákladová položka s částkou",
      ok: hasCosts,
      required: true,
    },
    {
      label: "Komentář AI k výsledku (doporučeno)",
      ok: !!comment,
      required: false,
    },
  ];
  const canFinish = checks.filter((c) => c.required).every((c) => c.ok);

  const summaryFor = (id: ScenarioId) => {
    const x = results[id].metrics;
    return {
      obrat_24m: Math.round(x.revenueTotal),
      zisk_24m: Math.round(x.profitTotal),
      dan_24m: Math.round(x.taxTotal),
      zisk_po_dani_24m: Math.round(x.profitAfterTax),
      marze_zisku_pct: x.profitMargin,
      hruba_marze_pct: x.grossMargin,
      potrebny_kapital: Math.round(x.requiredCapital),
      roi_pct: x.roi,
      bod_zvratu_mesic: x.breakEvenMonth,
      navratnost_mesic: x.paybackMonth,
      obrat_12_mesic: Math.round(x.revenue12),
      pno_12_pct: x.pno12,
      max_pno_pct: x.maxPno,
      ltv: x.ltv,
      cac: x.cac,
      ltv_cac: x.ltvCac,
    };
  };

  const buildSummary = () => ({
    typ: currentProject?.business_type,
    cilovy_zisk_pct: data.targetProfit,
    dan_z_prijmu_pct: data.taxRate ?? 0,
    prijmy: data.revenue,
    naklady: data.costs.filter((c) => c.amount > 0).map((c) => ({ polozka: c.name, castka: c.amount, druh: c.kind })),
    scenare: Object.fromEntries(SCENARIOS.map((s) => [s.id, summaryFor(s.id)])),
  });

  // Souhrn spočítaných čísel ukládáme hned (čte ho AI na serveru a navazující fáze).
  const saveSummary = async () => {
    if (!projectId) return;
    await supabase.from("project_data").upsert(
      {
        project_id: projectId,
        data_key: "business_case_summary",
        data_value: buildSummary(),
      },
      { onConflict: "project_id,data_key" },
    );
  };

  const runAssumptions = async () => {
    if (!projectId) return;
    setBusyAssumptions(true);
    const res = await callAi<{ items: AiAssumption[] }>(projectId, "case_assumptions");
    setBusyAssumptions(false);
    if (res.error || !res.output) {
      toast({
        title: "AI se nepodařilo použít",
        description: res.error,
        variant: "destructive",
      });
      return;
    }
    setAssumptions(res.output.items ?? []);
    setAssumptionsUsed((n) => n + 1);
    toast({
      title: "Doporučení jsou připravená",
      description: "U každého pole je můžete použít nebo ponechat svou hodnotu.",
    });
  };

  /** Jedním voláním: příjmy, částky nákladů, hodnocení kanálů a chybějící položky. Vyplní jen prázdná pole. */
  /** Volba formy podnikání nastaví sazbu daně; paušál přidá pevnou měsíční platbu do nákladů. */
  const chooseTaxForm = (form: TaxForm) =>
    setData((prev) => {
      const rate = TAX_FORMS.find((f) => f.id === form)?.rate ?? 0;
      let costs = prev.costs.filter((c) => c.name !== PAUSAL_2026.itemName);
      if (form === "pausal") {
        costs = [
          ...costs,
          { id: newId(), name: PAUSAL_2026.itemName, amount: PAUSAL_2026.band1Monthly, kind: "mesicni" as CostKind },
        ];
      }
      return { ...prev, taxForm: form, taxRate: rate, costs };
    });

  const runAutofill = async () => {
    if (!projectId) return;
    setBusyAutofill(true);
    await supabase
      .from("project_data")
      .upsert(
        { project_id: projectId, data_key: "business_case", data_value: data },
        { onConflict: "project_id,data_key" },
      );
    const res = await callAi<AutofillResult>(projectId, "case_autofill");
    setBusyAutofill(false);
    if (res.error || !res.output) {
      toast({ title: "AI se nepodařilo použít", description: res.error, variant: "destructive" });
      return;
    }
    const out = res.output;
    setData((prev) => {
      const revenue = { ...prev.revenue };
      for (const r of out.revenue ?? []) {
        // Prázdné pole nebo výchozí hodnota aplikace (odchodovost 5 %, růst 20 %) = ještě nezadáno.
        if (!revenue[r.field] || revenue[r.field] === EMPTY_REVENUE[r.field]) revenue[r.field] = r.value;
      }
      const costs = prev.costs.map((c) => {
        const h = out.items?.find((i) => i.id === c.id);
        if (h && !c.amount) return { ...c, amount: h.typical };
        return c;
      });
      const added = (out.missing ?? [])
        .filter((m) => !costs.some((c) => c.name.toLowerCase() === m.name.toLowerCase()))
        .map((m) => ({ id: newId(), name: m.name, amount: m.typical, kind: m.kind }));
      return { ...prev, revenue, costs: [...costs, ...added] };
    });
    setAssumptions(out.revenue ?? []);
    setCostHints({ items: out.items ?? [], missing: out.missing ?? [] });
    setAutofillUsed((n) => n + 1);
    toast({
      title: "AI vyplnila byznys case",
      description: "Prázdná pole jsou doplněná. Projděte je. U každého je vysvětlení a všechno můžete přepsat.",
    });
  };

  const runCostHints = async () => {
    if (!projectId) return;
    setBusyCosts(true);
    // Položky se ukládají se zpožděním – uložíme je hned, ať AI vidí aktuální seznam.
    await supabase
      .from("project_data")
      .upsert(
        { project_id: projectId, data_key: "business_case", data_value: data },
        { onConflict: "project_id,data_key" },
      );
    const res = await callAi<CostHints>(projectId, "case_costs");
    setBusyCosts(false);
    if (res.error || !res.output) {
      toast({
        title: "AI se nepodařilo použít",
        description: res.error,
        variant: "destructive",
      });
      return;
    }
    setCostHints({
      items: res.output.items ?? [],
      missing: res.output.missing ?? [],
    });
    setCostHintsUsed((n) => n + 1);
    toast({
      title: "Odhady jsou připravené",
      description: "U položek je můžete použít nebo zadat vlastní částku.",
    });
  };

  const runComment = async () => {
    if (!projectId) return;
    setBusy(true);
    await saveSummary();
    const res = await callAi<CaseComment>(projectId, "case_comment");
    setBusy(false);
    if (res.error || !res.output) {
      toast({
        title: "AI se nepodařilo použít",
        description: res.error,
        variant: "destructive",
      });
      return;
    }
    setComment(res.output);
    setCommentsUsed((n) => n + 1);
  };

  const finish = () => {
    void saveSummary();
    onComplete();
    setCelebrate(true);
  };

  const caseLines = () => {
    if (!hasRevenue) return [];
    const s = summaryFor(data.scenario);
    return [
      "",
      `Typ byznysu: ${typeName ?? "—"}`,
      `Obrat za 2 roky: ${czk(s.obrat_24m)}`,
      `Zisk za 2 roky: ${czk(s.zisk_24m)}`,
      `Potřebný kapitál: ${czk(s.potrebny_kapital)}`,
      `Bod zvratu: ${monthLabel(s.bod_zvratu_mesic)}`,
      `PNO ve 12. měsíci: ${pct(s.pno_12_pct)} (max. ${pct(s.max_pno_pct)})`,
    ];
  };

  const chartData = current.rows.map((r) => ({
    month: r.month,
    cumulative: Math.round(r.cumulative),
  }));
  const trough = current.rows.reduce((a, b) => (b.cumulative < a.cumulative ? b : a), current.rows[0]);
  // Roční položky patří do sekce Provoz.
  const costsByKind = (kind: CostKind) =>
    data.costs.filter((c) => c.kind === kind || (kind === "mesicni" && c.kind === "rocni"));

  const guideSteps: GuideStep[] = [
    {
      id: "ai",
      title: "Nechte AI předvyplnit čísla",
      time: "2 minuty",
      explain: [
        "Byznys case je jednoduchý výpočet: kolik vyděláte, kolik utratíte a jestli vám něco zůstane. Žádné účetnictví, stačí odhady.",
        "AI Michal zná váš projekt z bran 1 a 2 a doplní obvyklé hodnoty pro váš obor: cenu, počet zákazníků, marži i náklady. Vyplní jen prázdná pole, všechno pak můžete přepsat.",
        "Chcete raději psát sami? Krok přeskočte.",
      ],
      example: [
        [
          "Jak to dopadlo",
          "U WeSportly AI navrhla cenu předplatného a obvyklé náklady. Čísla jsme pak zkontrolovali a upravili.",
        ],
      ],
      doneWhen: "máte předvyplněno, nebo chcete psát sami (můžete pokračovat).",
      done: true,
    },
    {
      id: "prijmy",
      title: "Kolik vyděláte",
      time: "15–20 minut",
      think: true,
      explain: [
        "Vezměte si 12. měsíc po spuštění. Kolik toho prodáte za měsíc, za kolik a kolik vám z toho zůstane? Rozjezd do té doby dopočítáme sami.",
        "Buďte spíš opatrní. Nováček skoro vždy přecení, kolik zákazníků přijde. U každého pole je otazník s vysvětlením a tlačítko „Doporučit hodnoty s AI“ ukáže, co je v oboru obvyklé.",
        "Pozor na ceny za delší období: když prodáváte předplatné na 6 měsíců za 2 990 Kč, napište měsíční cenu 498 Kč.",
      ],
      example: [
        ["Cena", "předplatné 149 Kč měsíčně"],
        ["Zákazníci ve 12. měsíci", "300 předplatitelů"],
        ["Odchodovost", "8 % měsíčně (z každých 100 jich 8 za měsíc odejde)"],
        ["Pozor", "čísla jsou jen ilustrační"],
      ],
      doneWhen: "jsou vyplněné cena, objem a marže.",
      done: hasRevenue && (data.revenue.grossMargin > 0 || group === "content"),
    },
    {
      id: "naklady",
      title: "Kolik utratíte",
      time: "15–20 minut",
      think: true,
      explain: [
        "Náklady jsou ve třech skupinách: jednorázové před spuštěním (web, vybavení), měsíční provoz (hosting, účetní, nástroje) a marketing.",
        "Napište ke každé položce částku. Nevíte kolik? Tlačítko „Odhadnout částky s AI“ doplní obvyklé ceny v ČR a upozorní, na co jste zapomněli.",
        "Nezapomeňte na marketing. Bez něj se o vás nikdo nedozví, a to je nejčastější chyba v plánech.",
      ],
      example: [
        ["Jednorázově", "web 15 000 Kč, kamera a mikrofon 12 000 Kč"],
        ["Měsíčně", "hosting videí 600 Kč, účetní 1 500 Kč"],
        ["Marketing", "5 000 Kč měsíčně na reklamu na sociálních sítích"],
        ["Pozor", "čísla jsou jen ilustrační"],
      ],
      doneWhen: "aspoň jedna položka má částku.",
      done: hasCosts,
    },
    {
      id: "vysledek",
      title: "Vyplatí se to?",
      time: "10 minut",
      explain: [
        "Tady nic nevyplňujete, jen čtete. Podívejte se na tři věci: kolik peněz potřebujete na začátek (nejnižší bod grafu), kdy se dostanete do plusu a jaký je zisk za 2 roky.",
        "Přepněte na opatrný scénář. Když se to vyplatí i tehdy, je plán odolný. Když ne, vraťte se k příjmům nebo nákladům.",
        "Pokud vidíte upozornění „Čísla vypadají až příliš dobře“, berte ho vážně.",
      ],
      example: [
        ["Pozor", "čísla jsou jen ilustrační"],
        [
          "Co z toho plyne",
          "WeSportly potřebuje na začátek asi 40 000 Kč a do plusu se dostane zhruba v 10. měsíci. V opatrném scénáři později, ale pořád se to vyplatí.",
        ],
      ],
      doneWhen: "prohlédli jste si výsledek (můžete pokračovat).",
      done: true,
    },
    {
      id: "komentar",
      title: "Nechte si čísla okomentovat",
      time: "5 minut",
      explain: [
        "AI Michal se podívá na vaše čísla jako zkušený poradce: co je realistické, co je riskantní a na co si dát pozor.",
        "Komentář je doporučený, ale ne povinný. Bránu dokončíte i bez něj.",
      ],
      example: [
        [
          "Komentář",
          "Například: „Odchodovost 8 % je u předplatného obvyklá. Riziko vidím v nákladech na získání zákazníka, ověřte je malou kampaní.“",
        ],
      ],
      doneWhen: "máte komentář, nebo ho přeskočíte.",
      done: true,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-12 sm:px-6 lg:px-8">
      <DiagnosisDraftNote part="case" gate={3} />
      {celebrate && (
        <PhaseCelebration
          gate={3}
          title="Byznys case je hotový"
          message="Máte spočítaný obrat, zisk, potřebný kapitál i hranici PNO. Brány 1–3 jsou základ vašeho podnikatelského záměru."
          nextLabel="Pokračovat na Implementaci"
          onNext={() => navigate("/implementation")}
          onHome={() => navigate("/home")}
        />
      )}

      {/* Hlavička */}
      <Card className="card-apple p-6">
        <p className="text-sm font-semibold text-primary">Brána 3 ze 7</p>
        <h2 className="text-2xl font-bold">Byznys case</h2>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          Doplňte čísla a uvidíte, kolik peněz projekt potřebuje, kdy se dostane do zisku a kolik smíte dát do
          marketingu. Položky jsme převzali z Lean Canvasu, částky zadáváte vy.
        </p>
        <dl className="mt-5 grid gap-4 border-t border-border pt-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">Typ byznysu</dt>
            <dd className="font-semibold">
              {typeName ?? (
                <select
                  className="mt-1 h-9 w-full rounded-lg border border-input bg-card px-2"
                  defaultValue=""
                  onChange={(e) => projectId && setBusinessType(projectId, e.target.value)}
                >
                  <option value="" disabled>
                    Zvolte typ…
                  </option>
                  {businessTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Zákazník</dt>
            <dd className="line-clamp-2">{context?.customer || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">USP</dt>
            <dd className="line-clamp-2">{context?.usp || "—"}</dd>
          </div>
        </dl>
      </Card>

      <GateGuideProvider gate={3} steps={guideSteps}>
        <GuideStepBlock id="ai">
          {/* Vyplnit s AI */}
          <section className="flex flex-col gap-4 rounded-2xl border-2 border-primary/20 bg-accent/50 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <Sparkles className="h-5 w-5 text-primary" /> Vyplnit byznys case s AI
              </h3>
              <p className="max-w-2xl text-sm text-muted-foreground">
                AI podle vašeho projektu doplní cenu, objem, marži, růst i částky nákladů, upozorní na chybějící položky
                a barevně ohodnotí, které kanály dávají smysl. Vyplní jen prázdná pole a všechno pak můžete přepsat.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {currentProject?.business_type
                  ? `Zbývá ${Math.max(0, AI_LIMITS.navrh - autofillUsed)} z ${AI_LIMITS.navrh} pro tento projekt.`
                  : "Nejdřív zvolte typ byznysu v bráně 2."}
              </p>
              <AiPrivacyNote className="mt-2" />
            </div>
            <Button
              className="btn-apple shrink-0"
              onClick={runAutofill}
              disabled={busyAutofill || autofillUsed >= AI_LIMITS.navrh || !currentProject?.business_type}
            >
              {busyAutofill ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              {busyAutofill ? "Vyplňuji…" : autofillUsed ? "Vyplnit znovu" : "Vyplnit s AI"}
            </Button>
          </section>
        </GuideStepBlock>

        <GuideStepBlock id="prijmy">
          {/* Příjmy */}
          <Card className="card-apple p-6">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-lg font-bold">Příjmy</h3>
                <p className="text-sm text-muted-foreground">
                  Zadejte plán pro 12. měsíc po spuštění. Rozjezd k němu dopočítáme postupně, druhý rok podle zadaného
                  růstu. U každého pole najdete vysvětlivku pod otazníkem.
                </p>
              </div>
              <div className="shrink-0 sm:text-right">
                <Button
                  variant="outline"
                  className="rounded-[10px]"
                  onClick={runAssumptions}
                  disabled={busyAssumptions || assumptionsUsed >= AI_LIMITS.navrh || !currentProject?.business_type}
                >
                  {busyAssumptions ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  {busyAssumptions
                    ? "Hledám obvyklé hodnoty…"
                    : assumptions
                      ? "Doporučit znovu"
                      : "Doporučit hodnoty s AI"}
                </Button>
                <p className="mt-1 text-xs text-muted-foreground">
                  Marže, růst a další procenta podle oboru. Zbývá {Math.max(0, AI_LIMITS.navrh - assumptionsUsed)} z{" "}
                  {AI_LIMITS.navrh}.
                </p>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {revenueFields.map((f) => (
                <NumField
                  key={f.key}
                  id={`rev-${f.key}`}
                  label={f.label}
                  suffix={f.suffix}
                  placeholder={f.placeholder}
                  help={f.help}
                  value={data.revenue[f.key]}
                  onChange={(v) =>
                    setRevenue({
                      [f.key]: f.max ? Math.min(v, f.max) : v,
                    } as Partial<RevenueInputs>)
                  }
                  suggestion={assumptions?.find((a) => a.field === f.key)}
                />
              ))}
            </div>
          </Card>
        </GuideStepBlock>

        <GuideStepBlock id="naklady">
          {/* Náklady */}
          <Card className="card-apple p-6">
            <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-lg font-bold">Náklady</h3>
                <p className="text-sm text-muted-foreground">
                  Náklady na zboží a dopravu už jsou v hrubé marži. Sem patří vše ostatní. Položku bez částky
                  nepočítáme.
                </p>
              </div>
              <div className="shrink-0 sm:text-right">
                <Button
                  variant="outline"
                  className="rounded-[10px]"
                  onClick={runCostHints}
                  disabled={busyCosts || costHintsUsed >= AI_LIMITS.navrh || data.costs.length === 0}
                >
                  {busyCosts ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  {busyCosts ? "Odhaduji částky…" : costHints ? "Odhadnout znovu" : "Odhadnout částky s AI"}
                </Button>
                <p className="mt-1 text-xs text-muted-foreground">
                  Orientační ceny pro začínající projekt v ČR. Zbývá {Math.max(0, AI_LIMITS.navrh - costHintsUsed)} z{" "}
                  {AI_LIMITS.navrh}.
                </p>
              </div>
            </div>
            {costHints?.items.some((h) => h.fit) && (
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  Hodnocení AI podle toho, co dává smysl pro vašeho zákazníka:
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-1 rounded bg-emerald-500" /> doporučeno
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-1 rounded bg-orange-400" /> zvážit
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-1 rounded bg-red-500" /> nedoporučeno
                </span>
              </p>
            )}
            {costHints?.missing && costHints.missing.length > 0 && (
              <div className="mt-4 rounded-xl border-l-2 border-primary bg-accent/60 p-4 text-sm">
                <p className="font-semibold text-primary">AI upozorňuje na položky, které vám chybí</p>
                <ul className="mt-2 space-y-2">
                  {costHints.missing.map((m) => {
                    const added = data.costs.some((c) => c.name.toLowerCase() === m.name.toLowerCase());
                    return (
                      <li key={m.name} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <span>
                          <strong>{m.name}</strong> ({KIND_SHORT[m.kind]}, orientačně {czk(m.typical)}): {m.why}
                        </span>
                        {added ? (
                          <span className="shrink-0 text-xs font-semibold text-emerald-700">Přidáno</span>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 shrink-0 rounded-lg px-2.5"
                            onClick={() =>
                              setData((prev) => ({
                                ...prev,
                                costs: [
                                  ...prev.costs,
                                  {
                                    id: newId(),
                                    name: m.name,
                                    amount: m.typical,
                                    kind: m.kind,
                                  },
                                ],
                              }))
                            }
                          >
                            <Plus className="mr-1 h-3.5 w-3.5" /> Přidat
                          </Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {(["jednorazove", "mesicni", "marketing"] as CostKind[]).map((kind) => (
              <div key={kind} className="border-t border-border pt-5 mt-5 first-of-type:mt-3">
                <div className="mb-3">
                  <h4 className="font-semibold">{KIND_COPY[kind].title}</h4>
                  <p className="text-sm text-muted-foreground">{KIND_COPY[kind].hint}</p>
                </div>
                <ul className="space-y-2">
                  {costsByKind(kind).map((c) => {
                    const hint = costHints?.items.find((h) => h.id === c.id);
                    const fit = hint?.fit ? FIT_STYLE[hint.fit] : null;
                    return (
                      <li key={c.id} className={fit ? `border-l-4 pl-3 ${fit.border}` : ""}>
                        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 sm:flex">
                          <Input
                            value={c.name}
                            onChange={(e) => updateCost(c.id, { name: e.target.value })}
                            placeholder="Název položky"
                            className="col-span-3 min-w-0 sm:flex-1"
                            aria-label="Název položky"
                          />
                          <span className="relative min-w-0 sm:w-40 sm:shrink-0">
                            <Input
                              type="number"
                              inputMode="decimal"
                              min={0}
                              value={c.amount ? String(c.amount) : ""}
                              placeholder="0"
                              onChange={(e) =>
                                updateCost(c.id, {
                                  amount: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="pr-10 text-right tabular-nums"
                              aria-label={`Částka: ${c.name || "položka"} (${KIND_COPY[c.kind].unit})`}
                            />
                            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                              Kč
                            </span>
                          </span>
                          {c.kind === "marketing" ? (
                            <span className="flex h-11 w-[7.5rem] shrink-0 items-center px-2 text-sm text-muted-foreground">
                              měsíčně
                            </span>
                          ) : (
                            <select
                              value={c.kind}
                              onChange={(e) => updateCost(c.id, { kind: e.target.value as CostKind })}
                              className="h-11 w-[7.5rem] shrink-0 rounded-xl border border-input bg-card px-2 text-sm"
                              aria-label="Jak často platíte"
                            >
                              <option value="jednorazove">jednorázově</option>
                              <option value="mesicni">měsíčně</option>
                              <option value="rocni">ročně</option>
                            </select>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="shrink-0"
                            onClick={() => removeCost(c.id)}
                            aria-label="Odebrat položku"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        {hint && (
                          <div className="mt-1 flex flex-col gap-1 pl-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-3">
                            <span>
                              {fit && (
                                <span
                                  className={`mr-1.5 inline-block rounded-full px-2 py-0.5 font-semibold ${fit.badge}`}
                                >
                                  {fit.label}
                                </span>
                              )}
                              {hint.fitWhy && <span className="text-foreground">{hint.fitWhy} </span>}
                              <span className="font-semibold text-primary">
                                {c.kind === "marketing" ? "AI předpověď" : "AI: obvykle"} {czk(hint.typical)}
                              </span>
                              {hint.high > hint.low && ` (${czk(hint.low)} – ${czk(hint.high)})`}. {hint.why}
                            </span>
                            {c.amount === hint.typical ? (
                              <span className="shrink-0 font-semibold text-emerald-700">Použito</span>
                            ) : (
                              <button
                                type="button"
                                className="shrink-0 self-start font-semibold text-primary hover:underline sm:self-auto"
                                onClick={() => updateCost(c.id, { amount: hint.typical })}
                              >
                                Použít {czk(hint.typical)}
                              </button>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => addCost(kind)}>
                  <Plus className="mr-1 h-4 w-4" /> Přidat položku
                </Button>
                {kind !== "jednorazove" && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted-foreground">Rychle přidat:</span>
                    {(kind === "marketing" ? AD_CHANNELS : COMMON_MONTHLY)
                      .filter((ch) => !data.costs.some((c) => c.name.toLowerCase() === ch.toLowerCase()))
                      .map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              costs: [
                                ...prev.costs,
                                {
                                  id: newId(),
                                  name: ch,
                                  amount: 0,
                                  kind,
                                },
                              ],
                            }))
                          }
                          className="rounded-full border border-border px-3 py-1 text-sm hover:border-primary hover:text-primary"
                        >
                          + {ch}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            ))}
            <div className="mt-5 border-t border-border pt-5">
              <p className="mb-2 text-sm font-semibold">Forma podnikání a daně</p>
              <div role="radiogroup" aria-label="Forma podnikání" className="grid gap-2 sm:grid-cols-3">
                {TAX_FORMS.map((f) => {
                  const selected = data.taxForm === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => chooseTaxForm(f.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                        selected ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <span className="block font-semibold">{f.label}</span>
                      <span className="block text-xs text-muted-foreground">{f.hint}</span>
                    </button>
                  );
                })}
              </div>
              {hasRevenue && (
                <div className="mt-4">
                  <TaxRegimeAdvice rows={results.realisticky.rows} data={data} />
                </div>
              )}
            </div>
            <div className="mt-5 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
              <NumField
                id="tax-rate"
                label="Daň z příjmu (% ze zisku)"
                suffix="%"
                placeholder="např. 15"
                value={data.taxRate ?? 0}
                onChange={(v) => setData((prev) => ({ ...prev, taxRate: Math.min(v, 60) }))}
                help={HELP.dan}
              />
              <NumField
                id="target-profit"
                label="Cílový zisk (% z obratu)"
                suffix="% obratu"
                value={data.targetProfit}
                onChange={(v) => setData((prev) => ({ ...prev, targetProfit: Math.min(v, 90) }))}
                help={HELP.cilovyZisk}
              />
            </div>
          </Card>
        </GuideStepBlock>

        <GuideStepBlock id="vysledek">
          {/* Výsledek */}
          <Card className="card-apple p-6">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-lg font-bold">Výsledek za 2 roky</h3>
                <p className="text-sm text-muted-foreground">
                  Přepněte scénář a uvidíte, co se stane, když prodeje půjdou hůř nebo lépe.
                </p>
                {hasRevenue && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3 rounded-[10px]"
                    onClick={() => {
                      if (!access.premium) {
                        track("premium_blocked", { feature: "excel" }, currentProject?.id);
                        toast({
                          title: "Export do Excelu je v placeném přístupu",
                          description: "Vaše čísla jsou uložená. Po odemčení si tabulku stáhnete hned.",
                        });
                        navigate("/cenik");
                        return;
                      }
                      track("excel_export", {}, currentProject?.id);
                      return downloadBusinessCaseExcel({
                        projectName: currentProject?.name ?? "Projekt",
                        typeName,
                        group,
                        data,
                        results,
                      }).catch(() => toast({ title: "Export se nepodařil", variant: "destructive" }));
                    }}
                  >
                    {access.premium ? <FileSpreadsheet className="mr-2 h-4 w-4" /> : <Lock className="mr-2 h-4 w-4" />}{" "}
                    Stáhnout do Excelu
                  </Button>
                )}
              </div>
              <div
                role="radiogroup"
                aria-label="Scénář"
                className="flex rounded-xl border border-border p-1 sm:inline-flex"
              >
                {SCENARIOS.map((s) => (
                  <button
                    key={s.id}
                    role="radio"
                    aria-checked={data.scenario === s.id}
                    onClick={() => setData((prev) => ({ ...prev, scenario: s.id }))}
                    className={`flex-1 rounded-lg px-1.5 py-1.5 text-[13px] font-semibold sm:text-sm transition-colors sm:flex-none sm:px-3 ${
                      data.scenario === s.id
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    title={s.hint}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {!hasRevenue ? (
              <p className="rounded-xl bg-secondary/70 p-4 text-sm text-muted-foreground">
                Výsledek se ukáže, jakmile vyplníte příjmy.
              </p>
            ) : (
              <>
                {(m.profitMargin > 50 || (m.roi ?? 0) > 1000) && (
                  <p
                    className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200"
                    role="status"
                  >
                    <b>Čísla vypadají až příliš dobře</b> (marže zisku {pct(m.profitMargin)}
                    {m.roi !== null ? `, návratnost vložených peněz ${pct(m.roi)}` : ""}). Zkontrolujte hlavně cenu a
                    objem.
                    {group === "subscription" &&
                      " Cena je za měsíc: když prodáváte členství na delší období (např. 2 990 Kč na 6 měsíců), zadejte ji přepočtenou na měsíc (498 Kč)."}{" "}
                    Chybí-li vaše odměna nebo účetní, doplňte je do měsíčních nákladů.
                  </p>
                )}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <Stat label="Obrat" value={czk(m.revenueTotal)} help={HELP.obrat} />
                  <Stat
                    label={data.taxRate ? "Zisk před daní" : "Zisk"}
                    value={czk(m.profitTotal)}
                    note={data.taxRate ? `po dani ${czk(m.profitAfterTax)}` : `marže zisku ${pct(m.profitMargin)}`}
                    help={data.taxRate ? `${HELP.zisk} ${HELP.ziskPoZdaneni}` : HELP.zisk}
                  />
                  <Stat
                    label="Potřebný kapitál"
                    value={czk(m.requiredCapital)}
                    note="nejhlubší propad peněz"
                    help={HELP.kapital}
                  />
                  <Stat
                    label="ROI"
                    value={m.roi === null ? "—" : pct(m.roi)}
                    note="zisk za 2 roky ÷ potřebný kapitál"
                    help={HELP.roi}
                  />
                  <Stat
                    label="Bod zvratu"
                    value={monthLabel(m.breakEvenMonth)}
                    note="první měsíc v zisku"
                    help={HELP.bodZvratu}
                  />
                  <Stat
                    label="Návratnost"
                    value={monthLabel(m.paybackMonth)}
                    note="vložené peníze zpět"
                    help={HELP.navratnost}
                  />
                  <Stat label="Obrat ve 12. měsíci" value={czk(m.revenue12)} help={HELP.obrat12} />
                  <Stat label="Zisk ve 12. měsíci" value={czk(m.profit12)} help={HELP.zisk12} />
                </div>

                {/* Graf peněz v projektu */}
                <div className="mt-6">
                  <h4 className="font-semibold">Peníze v projektu celkem</h4>
                  <p className="text-sm text-muted-foreground">
                    Nejnižší bod křivky je kapitál, který musíte mít připravený. Kde křivka protne nulu, máte vložené
                    peníze zpět.
                  </p>
                  <div className="mt-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 16, right: 16, bottom: 4, left: 8 }}>
                        <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="0" vertical={false} />
                        <XAxis
                          dataKey="month"
                          tickLine={false}
                          axisLine={false}
                          tick={{
                            fontSize: 12,
                            fill: "hsl(var(--muted-foreground))",
                          }}
                          ticks={[0, 6, 12, 18, 24]}
                          tickFormatter={(v) => (v === 0 ? "start" : `${v}. m.`)}
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          width={64}
                          tick={{
                            fontSize: 12,
                            fill: "hsl(var(--muted-foreground))",
                          }}
                          tickFormatter={(v) => `${Math.round(v / 1000).toLocaleString("cs-CZ")} tis.`}
                        />
                        <ReferenceLine y={0} stroke="hsl(var(--foreground))" strokeOpacity={0.4} />
                        <Tooltip
                          formatter={(v: number) => [czk(v), "Peníze celkem"]}
                          labelFormatter={(l: number) => (l === 0 ? "Před spuštěním" : `${l}. měsíc`)}
                          contentStyle={{
                            borderRadius: 10,
                            border: "1px solid hsl(var(--border))",
                            fontSize: 13,
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="cumulative"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 5 }}
                        />
                        {m.requiredCapital > 0 && (
                          <ReferenceDot
                            x={trough.month}
                            y={Math.round(trough.cumulative)}
                            r={5}
                            fill="hsl(var(--gate-copper))"
                            stroke="hsl(var(--card))"
                            strokeWidth={2}
                            label={{
                              value: `potřebný kapitál ${czk(m.requiredCapital)}`,
                              position: "bottom",
                              fontSize: 12,
                              fill: "hsl(var(--foreground))",
                            }}
                          />
                        )}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* PNO */}
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border border-border p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="flex items-center gap-2 font-semibold">
                        PNO: podíl marketingu na obratu <InfoTip label="PNO" text={HELP.pno} />
                      </h4>
                      <RatingPill rating={m.pnoRating} />
                    </div>
                    <p className="mt-3 text-3xl font-bold tabular-nums">{pct(m.pno12)}</p>
                    <p className="text-sm text-muted-foreground">
                      ve 12. měsíci, maximum pro váš projekt je {pct(m.maxPno)}
                    </p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Maximum počítáme z vaší marže: hrubá marže {pct(m.grossMargin)} − ostatní náklady v % obratu −
                      cílový zisk {pct(data.targetProfit)}. Kurz s vysokou marží unese PNO kolem 20 %, prodej
                      elektroniky jen pár procent.
                    </p>
                  </div>
                  <div className="rounded-xl border border-border p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="font-semibold">Hodnota zákazníka a cena za jeho získání</h4>
                      {m.ltvCac !== null && <RatingPill rating={m.ltvCacRating} />}
                    </div>
                    <dl className="mt-3 space-y-1.5 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="flex items-center gap-1.5 text-muted-foreground">
                          LTV (zisk ze zákazníka za celou dobu) <InfoTip label="LTV" text={HELP.ltv} />
                        </dt>
                        <dd className="font-semibold tabular-nums">{m.ltv === null ? "—" : czk(m.ltv)}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="flex items-center gap-1.5 text-muted-foreground">
                          Cena za získání zákazníka <InfoTip label="Cena za získání zákazníka (CAC)" text={HELP.cac} />
                        </dt>
                        <dd className="font-semibold tabular-nums">{m.cac === null ? "—" : czk(m.cac)}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Poměr LTV k ceně za získání</dt>
                        <dd className="font-semibold tabular-nums">
                          {m.ltvCac === null ? "—" : `${(Math.round(m.ltvCac * 10) / 10).toLocaleString("cs-CZ")} : 1`}
                        </dd>
                      </div>
                      {m.extras.map((e) => (
                        <div key={e.label} className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">{e.label}</dt>
                          <dd className="font-semibold tabular-nums">{e.value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-3 text-xs text-muted-foreground">
                      Zdravý poměr LTV k ceně za získání je alespoň 3 : 1.
                    </p>
                  </div>
                </div>

                {/* Srovnání scénářů */}
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[480px] text-sm">
                    <caption className="mb-2 text-left font-semibold">Srovnání scénářů</caption>
                    <thead>
                      <tr className="border-b border-border text-left text-muted-foreground">
                        <th className="py-2 font-medium"> </th>
                        {SCENARIOS.map((s) => (
                          <th key={s.id} className="py-2 text-right font-medium">
                            {s.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {[
                        ["Zisk za 2 roky", (x: Metrics) => czk(x.profitTotal)],
                        ["Potřebný kapitál", (x: Metrics) => czk(x.requiredCapital)],
                        ["Bod zvratu", (x: Metrics) => monthLabel(x.breakEvenMonth)],
                        ["Návratnost", (x: Metrics) => monthLabel(x.paybackMonth)],
                        ["PNO ve 12. měsíci", (x: Metrics) => pct(x.pno12)],
                      ].map(([label, fn]) => (
                        <tr key={label as string} className="border-b border-border last:border-b-0">
                          <th scope="row" className="py-2 text-left font-normal text-muted-foreground">
                            {label as string}
                          </th>
                          {SCENARIOS.map((s) => (
                            <td
                              key={s.id}
                              className={`py-2 text-right ${s.id === data.scenario ? "font-semibold" : ""}`}
                            >
                              {(fn as (x: Metrics) => string)(results[s.id].metrics)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Card>
        </GuideStepBlock>

        <GuideStepBlock id="komentar">
          {/* Komentář AI */}
          <Card className="card-apple p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <AiMichalAvatar />
                <div>
                  <h3 className="text-lg font-bold">Komentář: {AI_NAME}</h3>
                  <AiMichalNote />
                  <p className="text-sm text-muted-foreground">
                    Projde spočítaná čísla všech tří scénářů a řekne, kde je plán citlivý a co si ověřit. Čísla
                    nevymýšlí.
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {hasRevenue && hasCosts
                      ? `Zbývá ${Math.max(0, AI_LIMITS.vyhodnoceni - commentsUsed)} z ${AI_LIMITS.vyhodnoceni} komentářů pro tento projekt.`
                      : "Nejdřív vyplňte příjmy a alespoň jeden náklad."}
                  </p>
                  <AiPrivacyNote className="mt-2" />
                </div>
              </div>
              <Button
                variant={comment ? "outline" : "default"}
                className="shrink-0 rounded-[10px]"
                onClick={runComment}
                disabled={busy || !hasRevenue || !hasCosts || commentsUsed >= AI_LIMITS.vyhodnoceni}
              >
                {busy ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : comment ? (
                  <RefreshCw className="mr-2 h-4 w-4" />
                ) : null}
                {busy ? "Připravuji komentář…" : comment ? "Okomentovat znovu" : "Okomentovat výsledek"}
              </Button>
            </div>
            {comment && (
              <div className="mt-6 space-y-5">
                <p className="text-base leading-relaxed">{comment.summary}</p>
                {comment.sensitivities?.length > 0 && (
                  <div>
                    <h4 className="mb-2 font-semibold">Kde je plán citlivý</h4>
                    <ul className="list-disc space-y-1 pl-5 text-sm">
                      {comment.sensitivities.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {comment.toVerify?.length > 0 && (
                  <div>
                    <h4 className="mb-2 font-semibold">Co si ověřit</h4>
                    <ul className="list-disc space-y-1 pl-5 text-sm">
                      {comment.toVerify.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {comment.nextSteps?.length > 0 && (
                  <div>
                    <h4 className="mb-2 font-semibold">Co udělat teď</h4>
                    <ol className="list-decimal space-y-1 pl-5 text-sm">
                      {comment.nextSteps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </Card>
        </GuideStepBlock>

        {/* Plán vs. skutečnost z napojeného účtu (zatím náhled) */}
        <Link
          to="/cash-flow"
          className="group flex items-center gap-4 rounded-2xl border border-leaf-200 bg-leaf-50 p-5 transition-colors hover:border-leaf-400"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-leaf-500 text-white">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex-1">
            <span className="flex items-center gap-2 font-bold">
              Plán a skutečnost z vašeho účtu
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">brzy</span>
            </span>
            <span className="block text-sm text-muted-foreground">
              Po napojení podnikatelského účtu porovnáme tento plán se skutečnými příjmy a výdaji a hlídáme hotovost.
            </span>
          </span>
          <ArrowRight
            className="h-5 w-5 shrink-0 text-leaf-700 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>

        <MethodFigures ids={["08_bod_zvratu", "09_ltv_cac"]} />

        <AdvisorsInline
          phase={3}
          title="Projděte čísla se seniorním poradcem"
          topic="Fáze 3 – Strategie a čísla"
          lines={caseLines()}
        />

        {/* Kontrola */}
        <Card id="guide-finish" className="card-apple p-6">
          <h3 className="mb-3 text-lg font-bold">Kontrola před dokončením</h3>
          <ul className="mb-5 space-y-2 text-sm">
            {checks.map((c) => (
              <li key={c.label} className="flex items-center gap-2">
                {c.ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <span
                    className={`h-4 w-4 rounded-full border-2 ${c.required ? "border-amber-400" : "border-border"}`}
                  />
                )}
                <span className={c.ok ? "" : "text-muted-foreground"}>{c.label}</span>
              </li>
            ))}
          </ul>
          <Button className="btn-apple w-full sm:w-auto" disabled={!canFinish} onClick={finish}>
            Dokončit bránu 3
          </Button>
        </Card>
      </GateGuideProvider>
    </div>
  );
};
