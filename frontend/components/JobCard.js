import Link from "next/link";
import { formatDate, formatMoney } from "@/lib/format";

const PREVIEW_LENGTH = 200;

export default function JobCard({ job }) {
  const description = job.description || "";
  const preview =
    description.length > PREVIEW_LENGTH
      ? `${description.slice(0, PREVIEW_LENGTH).trimEnd()}...`
      : description;

  return (
    <article className="card job-card">
      <div className="job-card__body">
        <p className="muted">
          {job.company} · {job.address}
        </p>
        <h2>
          <Link href={`/job/${job.id}`} className="job-card__link">
            {job.title}
          </Link>{" "}
          {job.isClosed && <span className="badge badge--closed">Closed</span>}
        </h2>
        <p>{preview}</p>
      </div>
      <ul className="job-card__facts">
        <li>{job.industry}</li>
        <li>{job.jobType}</li>
        <li>{formatMoney(job.salary)}</li>
        <li>Posted {formatDate(job.createdAt)}</li>
      </ul>
    </article>
  );
}
