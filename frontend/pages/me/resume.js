import { useRouter } from "next/router";
import { toast } from "react-toastify";
import Field from "@/components/Field";
import Form from "@/components/Form";
import Layout from "@/components/Layout";
import { request } from "@/lib/client";
import { protectedPage } from "@/lib/protected-page";

export default function ResumePage({ user }) {
  const router = useRouter();

  async function upload(form) {
    await request("PUT", "/me/resume", form);
    toast.success("Your resume was uploaded.");
    await router.replace(router.asPath);
  }

  return (
    <Layout title="Resume" narrow>
      <Form
        title="Upload resume"
        submitLabel={user.hasResume ? "Replace resume" : "Upload"}
        action={upload}
        footer={
          user.hasResume && (
            <p className="form__footer">
              <a href="/api/me/resume" download>
                Download your current resume
              </a>
            </p>
          )
        }
      >
        {(errors) => (
          <Field
            label="Resume"
            name="resume"
            type="file"
            accept="application/pdf"
            hint="PDF, 4 MB or smaller. Only employers you apply to can open it."
            error={errors.resume}
            required
          />
        )}
      </Form>
    </Layout>
  );
}

export const getServerSideProps = protectedPage();
