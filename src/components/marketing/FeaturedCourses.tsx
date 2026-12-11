import { Link } from "react-router-dom";
import { ArrowRight, Clock } from "lucide-react";
import { CourseLecturer } from "@/components/courses/CourseLecturer";
import { FEATURED_COURSES, durationLabel, hoursFloor10, useCourseHours, useLessonStats } from "@/lib/courses";

type Course = (typeof FEATURED_COURSES)[number];

/** Hlavní kurzy v pořadí, jak je Michal ukazuje; ostatní jako odkazy pod nimi. */
const MAIN_IDS = ["seo", "ppc", "web", "meta", "ga4", "affiliate"];
const MAIN = MAIN_IDS.map((id) => FEATURED_COURSES.find((c) => c.id === id)).filter((c): c is Course => !!c);
const OTHER = FEATURED_COURSES.filter((c) => !MAIN_IDS.includes(c.id));

/** Kurzy jako v katalogu e-learningu: karta s obrázkem, lektorem a délkou. */
export const FeaturedCourses = () => {
  const { course } = useCourseHours();
  const { hours, lessons } = useLessonStats();
  return (
    <section id="kurzy" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-8 md:py-24 lg:px-12">
      <div className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-[0.08em] text-leaf-700">Kurzy</p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Naučte se to. Získejte certifikát. Uplatněte se.
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          Za každý kurz certifikát s ověřovacím kódem, do životopisu i na LinkedIn. Třeba SEO nebo reklama v Googlu:
          dovednosti, které firmy hledají. Přes {hoursFloor10(hours)} hodin videí v {lessons.toLocaleString("cs-CZ")}{" "}
          krátkých lekcích, všechny v ceně.
        </p>
      </div>
      <ul className="mt-10 -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 sm:gap-5 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
        {MAIN.map((c) => (
          <li key={c.id} className="w-[85%] shrink-0 snap-start sm:w-auto">
            <Link
              to="/e-learning"
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg"
            >
              <div className="aspect-[16/9] mx-3 mt-3 overflow-hidden rounded-xl bg-muted">
                <img
                  src={c.cover}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                {c.lecturer && <CourseLecturer lecturer={c.lecturer} />}
                <h3 className="mt-3 text-xl font-extrabold leading-snug tracking-tight">{c.title}</h3>
                {c.description && (
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{c.description}</p>
                )}
                <p className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {durationLabel(course(c))}
                </p>
                <span className="mt-4 inline-flex h-12 items-center justify-center rounded-xl bg-primary text-base font-bold text-white transition-colors group-hover:bg-primary/90">
                  Získat přístup
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-muted-foreground">
        <span className="font-semibold text-foreground">A další: </span>
        {OTHER.map((c) => c.title).join(" · ")}
      </p>
      <Link
        to="/e-learning"
        className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-primary px-5 py-2 font-semibold text-primary hover:bg-primary hover:text-white"
      >
        Zobrazit všechny kurzy <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
};
