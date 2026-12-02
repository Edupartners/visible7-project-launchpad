import { ADVISORS, initials } from "@/lib/advisors";

/** Lektoři kurzu z přehledu poradců (podle příjmení, u „Lukáš“ podle křestního jména). */
export const lecturerPeople = (lecturer: string) =>
  ADVISORS.filter((a) => {
    const parts = a.name
      .replace(/,.*$/, "")
      .split(" ")
      .filter((w) => !w.includes("."));
    return lecturer.includes(parts[parts.length - 1]) || lecturer.trim() === parts[0];
  });

/** Řádek nad názvem kurzu: kulatá fotka lektora a jeho jméno, jako na kartách kurzů Edu Partners. */
export const CourseLecturer = ({ lecturer }: { lecturer: string }) => {
  const people = lecturerPeople(lecturer);
  return (
    <div className="flex items-center gap-2.5">
      {people.length > 0 && (
        <span className="flex shrink-0 -space-x-2">
          {people.map((a) =>
            a.photo ? (
              <img
                key={a.id}
                src={a.photo}
                alt=""
                loading="lazy"
                className="h-9 w-9 rounded-full border-2 border-card bg-muted object-cover object-top"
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
      <p className="text-sm font-semibold text-leaf-700">{lecturer}</p>
    </div>
  );
};
