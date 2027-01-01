import Link from "next/link";
import { withParam } from "@/lib/job-query";

export default function Pagination({ page, pages, query }) {
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pages">
      {page > 1 && (
        <Link className="btn btn--plain" href={withParam(query, "page", page - 1)}>
          Previous
        </Link>
      )}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages && (
        <Link className="btn btn--plain" href={withParam(query, "page", page + 1)}>
          Next
        </Link>
      )}
    </nav>
  );
}
