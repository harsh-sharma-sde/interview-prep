import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import BlogForm from "@/components/BlogForm";
import { api, requireUser } from "@/lib/api";

type EditBlogPageProps = { params: Promise<{ id: string }> };

export default function Page({ params }: EditBlogPageProps) {
  return (
    <Suspense fallback={<main className="narrow-shell"><p className="page-description">Preparing the editor...</p></main>}>
      <EditBlogPage params={params} />
    </Suspense>
  );
}

async function EditBlogPage({ params }: EditBlogPageProps) {
  await connection();
  if ((await requireUser()).role !== "admin") redirect("/");
  const id = Number((await params).id);
  const { data } = await (await api()).GET("/blogs/{id}", { params: { path: { id } } });
  if (!data) notFound();
  const { type, title, company, role, jd, sections } = data;
  return (
    <main className="narrow-shell">
      <Link className="reader-back" href={`/blogs/${id}`}>← Back to guide</Link>
      <header className="page-heading">
        <p className="eyebrow">Content studio</p>
        <h1 className="page-title">Edit preparation guide</h1>
        <p className="page-description">Update the details and practice material for “{title}”.</p>
      </header>
      <div className="form-card">
        <BlogForm id={id} initial={{ type, title, company, role, jd, sections }} />
      </div>
    </main>
  );
}
