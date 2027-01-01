import { useRouter } from "next/router";
import { withParam } from "@/lib/job-query";
import { EDUCATION, EXPERIENCE, JOB_TYPES, SALARY_RANGES } from "@/lib/options";

const GROUPS = [
  { name: "jobType", label: "Job type", options: JOB_TYPES.map((value) => ({ value, label: value })) },
  { name: "education", label: "Education", options: EDUCATION },
  { name: "experience", label: "Experience", options: EXPERIENCE },
  { name: "salary", label: "Salary", options: SALARY_RANGES },
];

/** One choice per group. Ticking the chosen box again clears it. */
export default function Filters() {
  const router = useRouter();
  const activeCount = GROUPS.filter((group) => router.query[group.name]).length;

  return (
    <details className="filters" open={activeCount > 0 || undefined}>
      <summary>Filters{activeCount > 0 && ` (${activeCount})`}</summary>
      <div className="filters__groups">
        {GROUPS.map((group) => (
          <fieldset key={group.name}>
            <legend>{group.label}</legend>
            {group.options.map(({ value, label }) => {
              const isChecked = router.query[group.name] === value;
              return (
                <label key={value} className="filters__option">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() =>
                      router.push(withParam(router.query, group.name, isChecked ? null : value))
                    }
                  />
                  {label}
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>
    </details>
  );
}
