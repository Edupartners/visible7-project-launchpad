import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { LAST_MEETING } from "@/lib/meetings";

/** Řada fotek z posledního setkání; klik fotku zvětší. */
export function MeetingPhotos() {
  const [open, setOpen] = useState<number | null>(null);
  const photo = open === null ? null : LAST_MEETING.photos[open];
  return (
    <div className="mx-auto mt-4 max-w-3xl text-left">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-leaf-700">{LAST_MEETING.label}</p>
      <ul className="mt-2 grid grid-cols-4 gap-2">
        {LAST_MEETING.photos.map((p, i) => (
          <li key={p.src}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="block aspect-[4/3] w-full overflow-hidden rounded-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-ring"
              aria-label={`Zvětšit fotku: ${p.alt}`}
            >
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-4xl p-2 sm:p-3">
          <DialogTitle className="sr-only">{photo?.alt ?? LAST_MEETING.label}</DialogTitle>
          {photo && <img src={photo.src} alt={photo.alt} className="max-h-[80vh] w-full rounded-lg object-contain" />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
