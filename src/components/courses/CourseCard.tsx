import { Link } from "react-router-dom";
import { Check, Sparkles } from "lucide-react";
import type { BlockVideoRow } from "@/lib/blockVideos";
import { FeaturedCourse, hoursLabel, lessonsLabel, videoMinutes } from "@/lib/courses";
import { CourseLecturer } from "@/components/courses/CourseLecturer";

/** Karta kurzu jako v katalogu LMS: obrázek, název, lektor, délka, postup a tlačítko (stejně jako typy byznysu v bráně 4). */
export const CourseCard = ({
  course,
  videos,
  watched,
  recommended = false,
  price,
}: {
  course: FeaturedCourse;
  videos: BlockVideoRow[];
  watched: Set<string>;
  recommended?: boolean;
  /** Cena samostatného kurzu, když ho uživatel nemá v členství (např. „1 490 Kč“). */
  price?: string;
}) => {
  const minutes = videos.reduce((s, v) => s + videoMinutes(v), 0);
  const seen = videos.filter((v) => watched.has(v.id)).length;
  const done = videos.length > 0 && seen === videos.length;
  const label = done ? "Pustit znovu" : seen > 0 ? "Pokračovat" : price ? `Koupit kurz za ${price}` : "Otevřít kurz";
  const length = `${lessonsLabel(videos.length)}${minutes > 0 ? ` · ${hoursLabel(minutes)}` : ""}`;
  const progress = seen > 0 && (
    <div className="mt-3">
      <p className="text-sm font-semibold">Hotovo {Math.round((seen / videos.length) * 100)} %</p>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary" style={{ width: `${(seen / videos.length) * 100}%` }} />
      </div>
    </div>
  );
  const frame = `group overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg ${
    recommended ? "border-transparent ring-[3px] ring-leaf-500" : "border-border"
  }`;
  return (
    <>
      {/* Mobil: kompaktní řádek, ať karta nezabírá celou obrazovku */}
      <Link to={`/kurz/${course.id}`} className={`${frame} flex gap-3 p-3 sm:hidden`}>
        <div className="relative aspect-[4/5] w-20 shrink-0 self-start overflow-hidden rounded-xl bg-muted">
          <img src={course.cover} alt="" loading="lazy" className="h-full w-full object-cover object-[93%_50%]" />
          {done && (
            <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-leaf-700">
              <Check className="h-3.5 w-3.5" strokeWidth={3} aria-label="Hotovo" />
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          {recommended && (
            <span className="mb-1 inline-flex w-fit items-center gap-1 rounded-full bg-leaf-500 px-2 py-0.5 text-[0.7rem] font-bold text-white">
              <Sparkles className="h-3 w-3" aria-hidden="true" /> Hodí se k vám
            </span>
          )}
          <h3 className="text-base font-extrabold leading-snug tracking-tight">{course.title}</h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{course.lecturer}</p>
          <p className="mt-1 text-xs text-muted-foreground">{length}</p>
          {progress}
          <span className="mt-auto pt-2 text-sm font-bold text-primary">{label} →</span>
        </div>
      </Link>

      <Link to={`/kurz/${course.id}`} className={`${frame} hidden h-full flex-col sm:flex`}>
        <div className="relative aspect-[16/9] mx-3 mt-3 overflow-hidden rounded-xl bg-muted">
          <img
            src={course.cover}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {recommended && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-leaf-500 px-2.5 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Hodí se k vašemu projektu
            </span>
          )}
          {done && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-leaf-700">
              <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /> Hotovo
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <CourseLecturer lecturer={course.lecturer} />
          <h3 className="mt-3 text-xl font-extrabold leading-snug tracking-tight">{course.title}</h3>
          {course.description && (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{course.description}</p>
          )}
          <p className="mt-auto pt-4 text-sm text-muted-foreground">{length}</p>
          {progress}
          <span className="mt-4 inline-flex h-12 items-center justify-center rounded-xl bg-primary text-base font-bold text-white transition-colors group-hover:bg-primary/90">
            {label}
          </span>
        </div>
      </Link>
    </>
  );
};
