import { useRouter } from "next/router";
import { toast } from "react-toastify";
import JobForm from "@/components/JobForm";
import Layout from "@/components/Layout";
import { request } from "@/lib/client";
import { protectedPage } from "@/lib/protected-page";

export default function AddJobPage() {
  const router = useRouter();

  async function create(job) {
    await request("POST", "/jobs", job);
    toast.success("Job posted.");
    await router.push("/company");
  }

  return (
    <Layout title="Post a job" narrow>
      <JobForm title="Post a job" submitLabel="Post job" onSave={create} />
    </Layout>
  );
}

export const getServerSideProps = protectedPage();
