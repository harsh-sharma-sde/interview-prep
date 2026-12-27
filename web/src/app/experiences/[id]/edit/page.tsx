import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import ExperienceForm from "@/components/ExperienceForm";
import { api, requireUser } from "@/lib/api";

type Props = { params: Promise<{ id: string }> };

export default function EditExperiencePage({ params }: Props) {
  return (
    <Suspense fallback={<main className="narrow-shell"><p className="page-description">Preparing the editor...</p></main>}>
      <EditExperience params={params} />
    </Suspense>
  );
}

async function EditExperience({ params }: Props) {
  await connection();
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();

  const { data, error } = await (await api()).GET("/experiences/{id}", { params: { path: { id } } });
  if (error || !data || data.owner_id !== user.id) notFound();

  return (
    <main className="narrow-shell">
      <Link className="reader-back" href={`/experiences/${data.id}`}>← Back to experience</Link>
      <header className="page-heading">
        <p className="eyebrow">Your entry</p>
        <h1 className="page-title">Edit interview experience</h1>
        <p className="page-description">Update the details and questions for your {data.company} interview.</p>
      </header>
      <div className="form-card">
        <ExperienceForm
          id={data.id}
          initial={{
            company: data.company,
            position: data.position,
            experience: data.experience,
            questions: data.questions,
          }}
        />
      </div>
    </main>
  );
}
