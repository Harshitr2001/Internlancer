import Link from "next/link";
import Layout from "@/components/Layout";
import Table from "@/components/Table";
import { backend } from "@/lib/backend";
import { formatDate } from "@/lib/format";
import { protectedPage } from "@/lib/protected-page";

const COLUMNS = [
  { label: "Name", render: (candidate) => candidate.name },
  {
    label: "Email",
    render: ({ email }) => (email ? <a href={`mailto:${email}`}>{email}</a> : "Not available"),
  },
  { label: "Applied on", render: (candidate) => formatDate(candidate.appliedAt) },
  {
    label: "Resume",
    render: (candidate) => (
      <a href={`/api/applications/${candidate.id}/resume`} download>
        Download resume
      </a>
    ),
  },
];

export default function CandidatesPage({ job, candidates }) {
  return (
    <Layout title={`Candidates for ${job.title}`}>
      <p>
        <Link href="/company">Back to my jobs</Link>
      </p>
      <h1>Candidates for {job.title}</h1>
      <Table columns={COLUMNS} rows={candidates} empty="Nobody has applied to this job yet." />
    </Layout>
  );
}

export const getServerSideProps = protectedPage(async ({ params }, token) => {
  const path = `/jobs/${encodeURIComponent(params.id)}`;
  const [candidates, { job }] = await Promise.all([
    backend(`${path}/candidates`, { token }),
    backend(path, { token }),
  ]);
  return { candidates, job };
});
