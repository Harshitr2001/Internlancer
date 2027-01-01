import { useRouter } from "next/router";
import { toast } from "react-toastify";
import JobForm from "@/components/JobForm";
import Layout from "@/components/Layout";
import { backend } from "@/lib/backend";
import { request } from "@/lib/client";
import { protectedPage } from "@/lib/protected-page";

export default function EditJobPage({ job }) {
  const router = useRouter();

  async function update(changes) {
    await request("PUT", `/jobs/${job.id}`, changes);
    toast.success("Job updated.");
    await router.push("/company");
  }

  return (
    <Layout title="Edit job" narrow>
      <JobForm title="Edit job" submitLabel="Save changes" job={job} onSave={update} />
    </Layout>
  );
}

export const getServerSideProps = protectedPage(async ({ params }, token) => {
  const { job, isOwner } = await backend(`/jobs/${encodeURIComponent(params.id)}`, { token });
  return isOwner ? { job } : null;
});
