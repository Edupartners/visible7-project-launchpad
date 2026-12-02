import { EntryAnswers, QUADRANTS, QuadrantId, entryPosition } from "@/lib/entryDiagnosis";

const clamp = (v: number) => Math.min(0.93, Math.max(0.07, v));

/** Kde se právě nacházíte: matice 2 × 2 (dovednosti × jasnost směru) s vaší tečkou. */
export const PositionMatrix = ({ answers }: { answers: EntryAnswers }) => {
  const p = entryPosition(answers);
  // Pořadí buněk v mřížce: nahoře vlevo, nahoře vpravo, dole vlevo, dole vpravo.
  const cells: QuadrantId[] = ["vizionar", "spoustec", "hledac", "remeslnik"];
  return (
    <section aria-labelledby="pozice" className="rounded-3xl border border-border bg-card p-5 sm:p-7">
      <p className="text-sm font-semibold text-leaf-700">Kde právě jste</p>
      <h2 id="pozice" className="mt-1 text-2xl font-extrabold tracking-tight">
        {p.name}
      </h2>
      <p className="mt-2 text-muted-foreground">{p.text}</p>

      <div className="mt-6 flex gap-2">
        <span className="flex w-5 shrink-0 items-center justify-center">
          <span className="-rotate-90 whitespace-nowrap text-xs font-semibold text-muted-foreground">
            Jasnost směru →
          </span>
        </span>
        <div className="flex-1">
          <div className="relative grid aspect-square max-h-[22rem] w-full grid-cols-2 grid-rows-2 gap-1 sm:aspect-[4/3]">
            {cells.map((id) => (
              <div
                key={id}
                className={`flex items-start rounded-xl p-3 text-sm font-bold ${
                  id === p.id ? "bg-signal/50 text-primary" : "bg-muted/60 text-muted-foreground"
                }`}
              >
                {QUADRANTS[id].name}
              </div>
            ))}
            <span
              className="absolute flex h-7 w-7 -translate-x-1/2 translate-y-1/2 items-center justify-center"
              style={{ left: `${clamp(p.x) * 100}%`, bottom: `${clamp(p.y) * 100}%` }}
              aria-hidden="true"
            >
              <span className="absolute h-full w-full animate-ping rounded-full bg-primary/40 motion-reduce:animate-none" />
              <span className="relative h-5 w-5 rounded-full border-[3px] border-white bg-primary shadow-md" />
            </span>
          </div>
          <p className="mt-2 text-right text-xs font-semibold text-muted-foreground">Dovednosti ke startu →</p>
        </div>
      </div>
      <p className="sr-only">
        Dovednosti ke startu {Math.round(p.x * 100)} %, jasnost směru {Math.round(p.y * 100)} %.
      </p>
      <p className="mt-4 text-xs text-muted-foreground">
        Poloha vychází z vašich odpovědí. Během bran se tečka posouvá doprava nahoru.
      </p>
    </section>
  );
};
