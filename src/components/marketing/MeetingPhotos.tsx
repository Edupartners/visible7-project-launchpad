import { LAST_MEETING } from "@/lib/meetings";

/** Malé fotky z posledního setkání: jen ukazují, že setkání opravdu běží. */
export function MeetingPhotos() {
  return (
    <div>
      <ul className="grid grid-cols-4 gap-1.5 md:grid-cols-2">
        {LAST_MEETING.photos.map((p) => (
          <li key={p.src} className="aspect-[4/3] overflow-hidden rounded-xl">
            <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover" />
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-xs text-muted-foreground">{LAST_MEETING.label}</p>
    </div>
  );
}
