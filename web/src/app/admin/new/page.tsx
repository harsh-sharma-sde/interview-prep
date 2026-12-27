import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import BlogForm from "@/components/BlogForm";
import { requireUser } from "@/lib/api";

export default function Page() {
  return (
    <Suspense fallback={<main className="narrow-shell"><p className="page-description">Preparing the editor...</p></main>}>
      <NewBlogPage />
    </Suspense>
  );
}

async function NewBlogPage() {
  await connection();
  if ((await requireUser()).role !== "admin") redirect("/");
  return (
    <main className="narrow-shell">
      <Link className="reader-back" href="/">← Back to preparation library</Link>
      <header className="page-heading">
        <p className="eyebrow">Content studio</p>
        <h1 className="page-title">Create a preparation guide</h1>
        <p className="page-description">Organize the key ideas, questions, and answers you want learners to practice. New content is public by default; private content is only visible to admins.</p>
      </header>
      <div className="form-card"><BlogForm /></div>
    </main>
  );
}
