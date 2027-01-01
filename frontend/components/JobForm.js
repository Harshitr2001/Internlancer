import { endOfDay, toDateInput } from "@/lib/format";
import { EDUCATION, EXPERIENCE, INDUSTRIES, JOB_TYPES } from "@/lib/options";
import Field from "./Field";
import Form from "./Form";

/** Used for posting a new job and for editing one. `onSave` receives the API's job fields. */
export default function JobForm({ title, submitLabel, job = {}, onSave }) {
  const originalDate = job.lastDate && toDateInput(job.lastDate);

  function save(form) {
    const { lastDate, ...fields } = Object.fromEntries(form);
    return onSave({
      ...fields,
      lastDate: lastDate === originalDate ? job.lastDate : endOfDay(lastDate),
    });
  }

  return (
    <Form title={title} submitLabel={submitLabel} action={save}>
      {(errors) => {
        const field = (name) => ({ name, defaultValue: job[name], error: errors[name] });
        return (
          <>
            <Field label="Job title" maxLength={200} required {...field("title")} />
            <Field label="Description" rows={7} required {...field("description")} />
            <div className="form__row">
              <Field label="Company" maxLength={100} required {...field("company")} />
              <Field
                label="Location"
                maxLength={100}
                placeholder="City, state"
                required
                {...field("address")}
              />
              <Field label="Contact email" type="email" required {...field("email")} />
              <Field
                label="Last date to apply"
                type="date"
                required
                {...field("lastDate")}
                defaultValue={originalDate}
              />
              <Field
                label="Salary (₹)"
                type="number"
                min={1}
                max={10000000}
                required
                {...field("salary")}
              />
              <Field
                label="Open positions"
                type="number"
                min={1}
                max={10000}
                required
                {...field("positions")}
              />
              <Field label="Job type" options={JOB_TYPES} {...field("jobType")} />
              <Field label="Industry" options={INDUSTRIES} {...field("industry")} />
              <Field label="Education" options={EDUCATION} {...field("education")} />
              <Field label="Experience" options={EXPERIENCE} {...field("experience")} />
            </div>
          </>
        );
      }}
    </Form>
  );
}
