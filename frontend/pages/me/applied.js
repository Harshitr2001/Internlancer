import Link from "next/link";
import Layout from "@/components/Layout";
import Table from "@/components/Table";
import { backend } from "@/lib/backend";
import { formatDate, formatMoney } from "@/lib/format";
import { protectedPage } from "@/lib/protected-page";

const COLUMNS = [
  { label: "Job", render: ({ job }) => <Link href={`/job/${job.id}`}>{job.title}</Link> },
  { label: "Company", render: ({ job }) => job.company },
  { label: "Salary", render: ({ job }) => formatMoney(job.salary) },
  { label: "Education", render: ({ job }) => job.education },
  { label: "Experience", render: ({ job }) => job.experience },
  { label: "Applied on", render: ({ appliedAt }) => formatDate(appliedAt) },
];

export default function AppliedPage({ applications }) {
  return (
    <Layout title="Jobs applied">
      <h1>Jobs applied</h1>
      <Table columns={COLUMNS} rows={applications} empty="You have not applied to any job yet." />
    </Layout>
  );
}

export const getServerSideProps = protectedPage(async (context, token) => ({
  applications: await backend("/me/applications", { token }),
}));
