/**
 * Správa → Videa: které video kolik lidí pustilo a kolik z něj viděli.
 * Bez administrátorů. Počítá se od 15. 12. 2026, dřív se měřilo jen kliknutí.
 */
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/visible7/client";
import { FEATURED_COURSES } from "@/lib/courses";
import { PHASE_VIDEOS } from "@/lib/phaseVideos";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- nové RPC zatím nejsou v typech
const db = supabase as any;

type Row = {
  vimeo_id: string;
  title: string | null;
  blocks: string[] | null;
  people: number;
  finished: number;
  avg_pct: number;
  plays: number;
  last_at: string;
};

type UserRow = { vimeo_id: string; title: string | null; max_pct: number; plays: number; last_at: string };

const phaseTitle = (vimeoId: string) => {
  const n = Object.entries(PHASE_VIDEOS).find(([, v]) => v.vimeoId === vimeoId)?.[0];
  return n ? `Úvodní video brány ${n}` : null;
};

const courseOf = (blocks: string[] | null) => {
  if (!blocks?.length) return null;
  const names = FEATURED_COURSES.filter((c) => blocks.some((b) => c.keys.includes(b) || c.blocks?.includes(b))).map(
    (c) => c.title,
  );
  return names.length ? names.join(", ") : null;
};

const videoName = (r: { vimeo_id: string; title: string | null }) =>
  r.title ?? phaseTitle(r.vimeo_id) ?? `Vimeo ${r.vimeo_id}`;

const date = (s: string) => new Date(s).toLocaleDateString("cs-CZ", { day: "numeric", month: "numeric" });

export function VideoStatsAdmin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    db.rpc("admin_video_stats").then(({ data, error }: { data: Row[] | null; error: { message: string } | null }) => {
      if (error) setError(error.message);
      else setRows(data ?? []);
    });
  }, []);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = (rows ?? []).map((r) => ({ ...r, name: videoName(r), course: courseOf(r.blocks) }));
    return t ? list.filter((r) => `${r.name} ${r.course ?? ""}`.toLowerCase().includes(t)) : list;
  }, [rows, q]);

  const total = useMemo(
    () => ({
      videos: rows?.length ?? 0,
      people: rows?.reduce((a, r) => a + r.people, 0) ?? 0,
      finished: rows?.reduce((a, r) => a + r.finished, 0) ?? 0,
    }),
    [rows],
  );

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
      <h2 className="text-lg font-bold">Co lidé sledují</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Bez administrátorů. Měří se od 15. 12. 2026. Dokoukáno = viděl aspoň 90 % videa nebo kapitoly.
      </p>

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
      {!rows && !error && <p className="mt-4 text-sm text-muted-foreground">Načítám…</p>}

      {rows && (
        <>
          <p className="mt-4 text-sm">
            <strong>{total.videos}</strong> videí pustilo dohromady <strong>{total.people}</strong>× (lidí × videí),
            dokoukáno <strong>{total.finished}</strong>×.
          </p>
          {rows.length > 0 && (
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Hledat video nebo kurz"
              className="mt-3 h-10 w-full max-w-sm rounded-lg border border-border bg-background px-3 text-sm"
            />
          )}
          {rows.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Zatím žádný student video nepustil.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-border text-xs text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Video</th>
                    <th className="py-2 pr-3 text-right font-medium">Lidí</th>
                    <th className="py-2 pr-3 text-right font-medium">Dokoukalo</th>
                    <th className="py-2 pr-3 text-right font-medium">Průměrně viděli</th>
                    <th className="py-2 pr-3 text-right font-medium">Přehrání</th>
                    <th className="py-2 text-right font-medium">Naposledy</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.vimeo_id} className="border-b border-border/60 align-top">
                      <td className="py-2 pr-3">
                        <a
                          href={`https://vimeo.com/${r.vimeo_id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium hover:underline"
                        >
                          {r.name}
                        </a>
                        {r.course && <div className="text-xs text-muted-foreground">{r.course}</div>}
                      </td>
                      <td className="py-2 pr-3 text-right tabular-nums">{r.people}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{r.finished}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{r.avg_pct} %</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{r.plays}</td>
                      <td className="py-2 text-right tabular-nums text-muted-foreground">{date(r.last_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}

/** Videa jednoho člověka v detailu uživatele. */
export function UserVideos({ userId }: { userId: string }) {
  const [rows, setRows] = useState<UserRow[] | null>(null);
  useEffect(() => {
    db.rpc("admin_user_videos", { p_user: userId }).then(({ data }: { data: UserRow[] | null }) => setRows(data ?? []));
  }, [userId]);
  if (!rows) return null;
  return (
    <div className="space-y-1 text-sm">
      <p className="font-semibold">
        Videa{" "}
        <span className="font-normal text-muted-foreground">
          {rows.length
            ? `pustil ${rows.length}, dokoukal ${rows.filter((r) => r.max_pct >= 90).length}`
            : "zatím žádné nepustil"}
        </span>
      </p>
      {rows.length > 0 && (
        <ul className="max-h-48 space-y-0.5 overflow-y-auto">
          {rows.map((r) => (
            <li key={r.vimeo_id} className="flex gap-2">
              <span className="min-w-0 flex-1 truncate">{videoName(r)}</span>
              <span className="tabular-nums text-muted-foreground">{r.max_pct} %</span>
              <span className="w-12 text-right tabular-nums text-muted-foreground">{date(r.last_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
