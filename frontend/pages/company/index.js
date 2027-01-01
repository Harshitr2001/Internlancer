import Link from "next/link";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import Layout from "@/components/Layout";
import Table from "@/components/Table";
import { backend } from "@/lib/backend";
import { request } from "@/lib/client";
import { formatDate, formatMoney } from "@/lib/format";
import { protectedPage } from "@/lib/protected-page";

export default function MyJobsPage({ jobs }) {
  const router = useRouter();

  async function remove(job) {
    if (!window.confirm(`Delete "${job.title}" and all its applications?`)) return;
    try {
      await request("DELETE", `/jobs/${job.id}`);
      toast.success("Job deleted.");
      await router.replace(router.asPath);
    } catch (error) {
      toast.error(error.message);
    }
  }

  const columns = [
    { label: "Job", render: (job) => <Link href={`/job/${job.id}`}>{job.title}</Link> },
    { label: "Salary", render: (job) => formatMoney(job.salary) },
    {
      label: "Last date",
      render: (job) => (
        <>
          {formatDate(job.lastDate)}{" "}
          {job.isClosed && <span className="badge badge--closed">Closed</span>}
        </>
      ),
    },
    {
      label: "Actions",
      render: (job) => (
        <div className="table__actions">
          <Link href={`/company/candidates/${job.id}`}>Candidates</Link>
          <Link href={`/company/${job.id}`}>Edit</Link>
          <button type="button" className="link-button danger" onClick={() => remove(job)}>
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <Layout title="My jobs">
      <div className="page-heading">
        <h1>My jobs</h1>
        <Link href="/company/add" className="btn">
          Post a job
        </Link>
      </div>
      <Table columns={columns} rows={jobs} empty="You have not posted any job yet." />
    </Layout>
  );
}

export const getServerSideProps = protectedPage(async (context, token) => ({
  jobs: await backend("/me/jobs", { token }),
}));
