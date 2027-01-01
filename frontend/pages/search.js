import { useRouter } from "next/router";
import Field from "@/components/Field";
import Form from "@/components/Form";
import Layout from "@/components/Layout";

export default function SearchPage() {
  const router = useRouter();

  async function search(form) {
    const params = new URLSearchParams();
    for (const [name, value] of form) {
      if (value.trim()) params.set(name, value.trim());
    }
    await router.push(`/?${params}`);
  }

  return (
    <Layout title="Search" narrow>
      <Form title="Search jobs" submitLabel="Search" action={search}>
        {() => (
          <>
            <Field label="Job title" name="keyword" placeholder="For example: developer" />
            <Field label="Location" name="location" placeholder="City or state" />
          </>
        )}
      </Form>
    </Layout>
  );
}
