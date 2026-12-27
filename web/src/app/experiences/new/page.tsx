import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import ExperienceForm from "@/components/ExperienceForm";
import { requireUser } from "@/lib/api";

export default function NewExperiencePage() {
  return (
    <Suspense fallback={<main className="narrow-shell"><p className="page-description">Preparing the experience form...</p></main>}>
      <NewExperience />
    </Suspense>
  );
}

async function NewExperience() {
  await connection();
  await requireUser();
  return (
    <main className="narrow-shell">
      <Link className="reader-back" href="/experiences">← Back to experiences</Link>
      <header className="page-heading">
        <p className="eyebrow">Community experiences</p>
        <h1 className="page-title">Share your interview experience</h1>
        <p className="page-description">Your story can help another candidate know what to expect.</p>
      </header>
      <div className="form-card">
        <ExperienceForm />
      </div>
    </main>
  );
}
