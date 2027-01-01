import Link from "next/link";
import Layout from "@/components/Layout";

export default function ErrorPage() {
  return (
    <Layout title="Something went wrong">
      <div className="empty">
        <h1>Something went wrong</h1>
        <p>The service is not available right now. Please try again in a moment.</p>
        <Link href="/" className="btn">
          Back to jobs
        </Link>
      </div>
    </Layout>
  );
}
