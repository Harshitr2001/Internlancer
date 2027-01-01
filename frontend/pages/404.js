import Link from "next/link";
import Layout from "@/components/Layout";

export default function NotFoundPage() {
  return (
    <Layout title="Page not found">
      <div className="empty">
        <h1>Page not found</h1>
        <p>This page or job does not exist, or is not yours to open.</p>
        <Link href="/" className="btn">
          Back to jobs
        </Link>
      </div>
    </Layout>
  );
}
