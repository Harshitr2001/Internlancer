import Link from "next/link";
import { useRouter } from "next/router";
import Field from "@/components/Field";
import Form from "@/components/Form";
import Layout from "@/components/Layout";
import { useSession } from "@/context/session";
import { request } from "@/lib/client";
import { safeNext } from "@/lib/safe-next";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useSession();

  async function login(form) {
    await request("POST", "/login", Object.fromEntries(form));
    await refresh();
    await router.push(safeNext(router.query.next));
  }

  return (
    <Layout title="Login" narrow>
      <Form
        title="Login"
        submitLabel="Login"
        action={login}
        footer={
          <p className="form__footer">
            New to Internlancer? <Link href="/auth/register">Create an account</Link>
          </p>
        }
      >
        {() => (
          <>
            <Field label="Email" name="email" type="email" autoComplete="email" required />
            <Field
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </>
        )}
      </Form>
    </Layout>
  );
}
