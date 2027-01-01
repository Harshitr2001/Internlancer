import { useRouter } from "next/router";
import { toast } from "react-toastify";
import AccountFields from "@/components/AccountFields";
import Form from "@/components/Form";
import Layout from "@/components/Layout";
import { useSession } from "@/context/session";
import { request } from "@/lib/client";
import { protectedPage } from "@/lib/protected-page";

export default function ProfilePage({ user }) {
  const router = useRouter();
  const { refresh, logout } = useSession();

  async function save(form) {
    await request("PUT", "/me", Object.fromEntries(form));
    if (form.get("password")) {
      await logout();
      toast.success("Password changed. Please log in again.");
      await router.push("/auth/login");
      return;
    }
    await refresh();
    toast.success("Profile updated.");
  }

  return (
    <Layout title="Profile" narrow>
      <Form title="Profile" submitLabel="Save profile" action={save}>
        {(errors) => (
          <AccountFields
            errors={errors}
            user={user}
            passwordHint="Leave empty to keep your password. Changing it logs you out everywhere."
          />
        )}
      </Form>
    </Layout>
  );
}

export const getServerSideProps = protectedPage();
