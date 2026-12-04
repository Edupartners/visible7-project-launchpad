import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/visible7/client";
import { addStudent, removeStudent } from "@/lib/studySchedule";
import { COURSE_ORDER, courseById } from "@/lib/courses";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("cs-CZ", { day: "numeric", month: "numeric", year: "numeric" });

export interface CourseGrant {
  user_id: string;
  course_id: string;
  access_until: string;
}

/** Přístupy jednoho uživatele: studium, členství a jednotlivé kurzy. */
export function UserAccess({
  userId,
  email,
  plan,
  until,
  paid,
  isStudent,
  courses,
  onChanged,
}: {
  userId: string;
  email: string;
  plan: string;
  until: string | null;
  paid: boolean;
  isStudent: boolean;
  courses: CourseGrant[];
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [course, setCourse] = useState<string>(COURSE_ORDER[0]);
  const activeCourses = courses.filter((c) => new Date(c.access_until).getTime() > Date.now());
  const member = paid && plan !== "trial";

  const run = async (fn: () => Promise<string | null>, ok: string) => {
    setBusy(true);
    setMsg(null);
    const err = await fn();
    setBusy(false);
    setMsg(err ?? ok);
    if (!err) onChanged();
  };
  const rpc = async (name: string, args: Record<string, unknown>) => {
    const { error } = await db.rpc(name, args);
    return error?.message ?? null;
  };

  const row = "flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background p-3 text-sm";

  return (
    <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
      <p className="flex items-center gap-1.5 text-sm font-semibold">
        <KeyRound className="h-4 w-4" /> Přístupy
      </p>

      <div className={row}>
        <span className="min-w-[9rem] font-semibold">Studium</span>
        <span className="flex-1 text-muted-foreground">
          {isStudent ? "Je student semestru, vidí Studium." : "Není student."}
        </span>
        {isStudent ? (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => run(() => removeStudent(userId), "Odebráno ze studia. Členství zůstává.")}
          >
            Odebrat ze studia
          </Button>
        ) : (
          <Button
            size="sm"
            disabled={busy}
            onClick={() => run(() => addStudent(email), "Přidáno do studia, členství na rok je zapnuté.")}
          >
            Přidat do studia
          </Button>
        )}
      </div>

      <div className={row}>
        <span className="min-w-[9rem] font-semibold">Členství</span>
        <span className="flex-1 text-muted-foreground">
          {member
            ? until
              ? `Platí do ${fmt(until)}. Všechny kurzy, brány i semináře pro členy.`
              : "Platí bez omezení."
            : "Nemá. Bez členství má jen vstupní diagnostiku."}
        </span>
        <Button
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => run(() => rpc("admin_set_membership", { p_user: userId, p_days: 31 }), "Přidán měsíc.")}
        >
          +1 měsíc
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => run(() => rpc("admin_set_membership", { p_user: userId, p_days: 365 }), "Přidán rok.")}
        >
          +1 rok
        </Button>
        {member && until && (
          <Button
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => run(() => rpc("admin_set_membership", { p_user: userId, p_days: 0 }), "Členství vypnuto.")}
          >
            Vypnout
          </Button>
        )}
      </div>

      <div className={row}>
        <span className="min-w-[9rem] font-semibold">Jednotlivé kurzy</span>
        <span className="flex flex-1 flex-wrap gap-1.5">
          {activeCourses.length === 0 && <span className="text-muted-foreground">Žádný samostatný kurz.</span>}
          {activeCourses.map((c) => (
            <span key={c.course_id} className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5">
              {courseById(c.course_id)?.title ?? c.course_id} do {fmt(c.access_until)}
              <button
                type="button"
                disabled={busy}
                className="ml-1 text-xs text-muted-foreground hover:text-foreground"
                aria-label="Odebrat kurz"
                onClick={() =>
                  run(
                    () => rpc("admin_set_course", { p_user: userId, p_course: c.course_id, p_days: 0 }),
                    "Kurz odebrán.",
                  )
                }
              >
                ✕
              </button>
            </span>
          ))}
        </span>
        <select
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          className="h-9 max-w-[16rem] rounded-md border border-input bg-background px-2 text-sm"
          aria-label="Kurz"
        >
          {COURSE_ORDER.map((id) => (
            <option key={id} value={id}>
              {courseById(id)?.title ?? id}
            </option>
          ))}
        </select>
        <Button
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() =>
            run(() => rpc("admin_set_course", { p_user: userId, p_course: course, p_days: 365 }), "Kurz přidán na rok.")
          }
        >
          Přidat na rok
        </Button>
      </div>

      {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
    </div>
  );
}
