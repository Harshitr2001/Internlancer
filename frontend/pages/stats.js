import { useState } from "react";
import Field from "@/components/Field";
import Form from "@/components/Form";
import Layout from "@/components/Layout";
import { request } from "@/lib/client";
import { formatMoney } from "@/lib/format";

export default function StatsPage() {
  const [result, setResult] = useState(null);

  async function load(form) {
    const topic = form.get("topic").trim();
    setResult({ topic, stats: await request("GET", `/stats/${encodeURIComponent(topic)}`) });
  }

  return (
    <Layout title="Topic stats" narrow>
      <Form title="Topic stats" submitLabel="Get stats" action={load}>
        {() => (
          <Field
            label="Topic"
            name="topic"
            placeholder="For example: developer"
            hint="Looks for the topic in job titles."
            required
          />
        )}
      </Form>
      <div aria-live="polite">{result && <Stats {...result} />}</div>
    </Layout>
  );
}

function Stats({ topic, stats }) {
  if (stats.total_jobs === 0) return <p className="empty">No jobs found for &quot;{topic}&quot;.</p>;
  const facts = [
    ["Jobs", stats.total_jobs],
    ["Average open positions", stats.avg_positions.toFixed(1)],
    ["Lowest salary", formatMoney(stats.min_salary)],
    ["Highest salary", formatMoney(stats.max_salary)],
    ["Average salary", formatMoney(stats.avg_salary)],
  ];
  return (
    <section className="card card--padded">
      <h2>Stats for &quot;{topic}&quot;</h2>
      <dl className="facts">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="muted">Based only on jobs posted on Internlancer.</p>
    </section>
  );
}
