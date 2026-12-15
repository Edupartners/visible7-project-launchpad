/**
 * Měření sledování videí z Vimea: přehrání a kolik procent člověk viděl.
 * Zapisuje se jen u přihlášených, po každých 10 % a při pauze či konci.
 */
import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/visible7/client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- nové RPC zatím nejsou v typech
const db = supabase as any;

function report(vimeoId: string, pct: number, play = false) {
  void db.rpc("video_progress", { p_vimeo: vimeoId, p_pct: Math.round(pct), p_play: play }).then(
    () => undefined,
    () => undefined,
  );
}

type Opts = {
  /** Začátek a konec kapitoly v sekundách (u dlouhých záznamů). */
  start?: number | null;
  end?: number | null;
  /** Zavolá se jednou, když člověk uvidí aspoň 90 %. */
  onFinish?: () => void;
};

export function useVimeoProgress(
  ref: React.RefObject<HTMLIFrameElement>,
  vimeoId: string | null | undefined,
  { start, end, onFinish }: Opts = {},
) {
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  useEffect(() => {
    if (!vimeoId) return;
    let played = false;
    let sent = -1; // poslední odeslaná desítka procent
    let pct = 0;
    let finished = false;
    const send = (method: string, value?: unknown) =>
      ref.current?.contentWindow?.postMessage(JSON.stringify({ method, value }), "https://player.vimeo.com");

    const update = (seconds: number, duration: number) => {
      const from = start ?? 0;
      const to = end ?? duration;
      if (!to || to <= from) return;
      pct = Math.max(pct, Math.min(100, ((seconds - from) / (to - from)) * 100));
      const bucket = Math.floor(pct / 10);
      if (bucket > sent) {
        sent = bucket;
        report(vimeoId, pct);
      }
      if (pct >= 90 && !finished) {
        finished = true;
        finishRef.current?.();
      }
    };

    const onMsg = (e: MessageEvent) => {
      if (e.origin !== "https://player.vimeo.com" || e.source !== ref.current?.contentWindow) return;
      let d: { event?: string; data?: { seconds?: number; duration?: number } } | null = null;
      try {
        d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (!d?.event) return;
      if (d.event === "ready") {
        for (const ev of ["play", "timeupdate", "pause", "ended"]) send("addEventListener", ev);
      } else if (d.event === "play" && !played) {
        played = true;
        report(vimeoId, pct, true);
      } else if (d.event === "timeupdate") {
        update(d.data?.seconds ?? 0, d.data?.duration ?? 0);
      } else if (d.event === "pause") {
        if (pct > 0) report(vimeoId, pct);
      } else if (d.event === "ended") {
        pct = 100;
        sent = 10;
        report(vimeoId, 100);
        if (!finished) {
          finished = true;
          finishRef.current?.();
        }
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [ref, vimeoId, start, end]);
}
