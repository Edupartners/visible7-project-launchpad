import { Link } from "react-router-dom";
import { Check, Sparkles } from "lucide-react";
import type { BlockVideoRow } from "@/lib/blockVideos";
import { FeaturedCourse, hoursLabel, lessonsLabel, videoMinutes } from "@/lib/courses";
import { ADVISORS, initials } from "@/lib/advisors";

/** Lektoři kurzu s fotkou z přehledu poradců (podle příjmení, u „Lukáš“ podle křestního jména). */
const lecturerPeople = (lecturer: string) =>
  ADVISORS.filter((a) => {
    const parts = a.name
      .replace(/,.*$/, "")
      .split(" ")
      .filter((w) => !w.includes("."));
    const first = parts[0];
    const last = parts[parts.length - 1];
    return lecturer.includes(last) || lecturer.trim() === first;
  });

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
  const people = lecturerPeople(course.lecturer);
  return (
    <Link
      to={`/kurz/${course.id}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg ${
        recommended ? "border-transparent ring-[3px] ring-leaf-500" : "border-border"
      }`}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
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
        <div className="flex items-center gap-2.5">
          {people.length > 0 && (
            <span className="flex -space-x-2">
              {people.map((a) =>
                a.photo ? (
                  <img
                    key={a.id}
                    src={a.photo}
                    alt=""
                    loading="lazy"
                    className="h-9 w-9 rounded-full border-2 border-card object-cover"
                  />
                ) : (
                  <span
                    key={a.id}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-muted text-xs font-bold"
                  >
                    {initials(a.name)}
                  </span>
                ),
              )}
            </span>
          )}
          <p className="text-sm font-semibold text-leaf-700">{course.lecturer}</p>
        </div>
        <h3 className="mt-3 text-xl font-extrabold leading-snug tracking-tight">{course.title}</h3>
        <p className="mt-auto pt-4 text-sm text-muted-foreground">
          {lessonsLabel(videos.length)}
          {minutes > 0 ? ` · ${hoursLabel(minutes)}` : ""}
        </p>
        {seen > 0 && (
          <div className="mt-3">
            <p className="text-sm font-semibold">Hotovo {Math.round((seen / videos.length) * 100)} %</p>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary" style={{ width: `${(seen / videos.length) * 100}%` }} />
            </div>
          </div>
        )}
        <span className="mt-4 inline-flex h-12 items-center justify-center rounded-xl bg-primary text-base font-bold text-white transition-colors group-hover:bg-primary/90">
          {done ? "Pustit znovu" : seen > 0 ? "Pokračovat" : price ? `Koupit kurz za ${price}` : "Otevřít kurz"}
        </span>
      </div>
    </Link>
  );
};
