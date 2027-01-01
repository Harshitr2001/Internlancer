import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { toast } from "react-toastify";
import Layout from "@/components/Layout";
import { backendAsGuest } from "@/lib/backend";
import { request } from "@/lib/client";
import { formatDate, formatMoney } from "@/lib/format";
import { readToken } from "@/lib/session";

export default function JobPage({ job, candidates, isOwner, hasApplied }) {
  const summary = [
    ["Job type", job.jobType],
    ["Industry", job.industry],
    ["Salary", formatMoney(job.salary)],
    ["Open positions", job.positions],
    ["Education", job.education],
    ["Experience", job.experience],
  ];

  return (
    <Layout title={job.title}>
      <div className="job-page">
        <article className="card card--padded">
          <h1>{job.title}</h1>
          <p className="muted">
            {job.company} · {job.address}
          </p>
          <div className="job-page__apply">
            <ApplyAction job={job} isOwner={isOwner} hasApplied={hasApplied} />
            <span className="muted">
              {candidates} {candidates === 1 ? "person has" : "people have"} applied
            </span>
          </div>

          <h2>Description</h2>
          <p className="multiline">{job.description}</p>

          <h2>Summary</h2>
          <dl className="facts">
            {summary.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <aside className="card card--padded">
          <h2>More details</h2>
          <dl>
            <dt>Contact</dt>
            <dd>
              <a href={`mailto:${job.email}`}>{job.email}</a>
            </dd>
            <dt>Posted</dt>
            <dd>{formatDate(job.createdAt)}</dd>
            <dt>Last date to apply</dt>
            <dd>{formatDate(job.lastDate)}</dd>
          </dl>
        </aside>
      </div>
    </Layout>
  );
}

function ApplyAction({ job, isOwner, hasApplied }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function apply() {
    setPending(true);
    try {
      await request("POST", `/jobs/${job.id}/apply`);
      toast.success("Application sent.");
      await router.replace(router.asPath);
    } catch (error) {
      if (error.status === 401) {
        await router.push(`/auth/login?next=${encodeURIComponent(router.asPath)}`);
      } else {
        toast.error(error.message);
      }
    } finally {
      setPending(false);
    }
  }

  if (isOwner) {
    return (
      <Link href={`/company/candidates/${job.id}`} className="btn">
        View candidates
      </Link>
    );
  }
  if (hasApplied) return <span className="badge badge--done">You have applied</span>;
  if (job.isClosed) return <span className="badge badge--closed">Applications are closed</span>;
  return (
    <button type="button" className="btn" onClick={apply} disabled={pending}>
      {pending ? "Sending..." : "Apply now"}
    </button>
  );
}

export async function getServerSideProps({ req, params }) {
  try {
    const path = `/jobs/${encodeURIComponent(params.id)}`;
    return { props: await backendAsGuest(path, readToken(req)) };
  } catch (error) {
    if (error.status === 404) return { notFound: true };
    throw error;
  }
}
