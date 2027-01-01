import Link from "next/link";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import AccountFields from "@/components/AccountFields";
import Form from "@/components/Form";
import Layout from "@/components/Layout";
import { request } from "@/lib/client";

export default function RegisterPage() {
  const router = useRouter();

  async function register(form) {
    await request("POST", "/register", Object.fromEntries(form));
    toast.success("Your account is ready. Please log in.");
    await router.push("/auth/login");
  }

  return (
    <Layout title="Register" narrow>
      <Form
        title="Create an account"
        submitLabel="Register"
        action={register}
        footer={
          <p className="form__footer">
            Already have an account? <Link href="/auth/login">Login</Link>
          </p>
        }
      >
        {(errors) => (
          <AccountFields errors={errors} passwordHint="At least 8 characters." passwordRequired />
        )}
      </Form>
    </Layout>
  );
}
