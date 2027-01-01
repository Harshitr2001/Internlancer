import { useRouter } from "next/router";
import Filters from "@/components/Filters";
import JobCard from "@/components/JobCard";
import Layout from "@/components/Layout";
import Pagination from "@/components/Pagination";
import { backendAsGuest } from "@/lib/backend";
import { toJobQuery, withParam } from "@/lib/job-query";

export default function HomePage({ jobs, count, page, pages }) {
  const { query } = useRouter();
  const search = [query.keyword && `"${query.keyword}"`, query.location && `in ${query.location}`]
    .filter(Boolean)
    .join(" ");

  return (
    <Layout>
      <div className="with-sidebar">
        <Filters />
        <section>
          <h1>{search ? `Jobs for ${search}` : "Recent jobs"}</h1>
          <p className="muted">
            {count} {count === 1 ? "job" : "jobs"} found
          </p>
          {jobs.length > 0 ? (
            jobs.map((job) => <JobCard key={job.id} job={job} />)
          ) : (
            <p className="empty">No jobs match. Try removing a filter.</p>
          )}
          <Pagination page={page} pages={pages} query={query} />
        </section>
      </div>
    </Layout>
  );
}

export async function getServerSideProps({ query }) {
  try {
    return { props: await backendAsGuest(`/jobs?${toJobQuery(query)}`) };
  } catch (error) {
    const isPastLastPage = error.status === 404 && query.page;
    if (isPastLastPage) {
      return { redirect: { destination: withParam(query, "page", null), permanent: false } };
    }
    if (error.status === 400) return { notFound: true };
    throw error;
  }
}
