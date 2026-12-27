import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import BlogView from "@/components/BlogView";
import ConfirmActionForm from "@/components/ConfirmActionForm";
import { api, requireUser } from "@/lib/api";
import { deleteBlog } from "@/lib/actions";

type BlogPageProps = { params: Promise<{ id: string }> };

export default function Page({ params }: BlogPageProps) {
  return (
    <Suspense fallback={<main className="narrow-shell"><p className="page-description">Loading preparation guide...</p></main>}>
      <BlogPage params={params} />
    </Suspense>
  );
}

async function BlogPage({ params }: BlogPageProps) {
  await connection();
  const user = await requireUser();
  const id = Number((await params).id);
  const { data } = await (await api()).GET("/blogs/{id}", { params: { path: { id } } });
  if (!data) notFound();
  return (
    <main className="narrow-shell">
      <Link className="reader-back" href="/">← Back to preparation library</Link>
      <div className="reader-card">
      {user.role === "admin" && (
        <div className="reader-actions">
          <span className="type-badge">Admin controls</span>
          <div className="form-actions">
            <Link className="button button-secondary" href={`/blogs/${id}/edit`}>Edit guide</Link>
            <ConfirmActionForm
              action={deleteBlog.bind(null, id)}
              title="Delete this guide?"
              description="This guide and its questions and answers will be permanently removed."
              confirmLabel="Delete guide"
              buttonLabel="Delete guide"
              buttonClassName="button button-danger"
            />
          </div>
        </div>
      )}
      <BlogView blog={data} isAdmin={user.role === "admin"} />
      </div>
    </main>
  );
}
