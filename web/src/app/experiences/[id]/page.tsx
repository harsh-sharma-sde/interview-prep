import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import ConfirmActionForm from "@/components/ConfirmActionForm";
import RichText from "@/components/RichText";
import { api, requireUser } from "@/lib/api";
import { deleteExperience } from "@/lib/actions";
import { experienceContentForEditor } from "@/lib/experience-content";

type Props = { params: Promise<{ id: string }> };

export default function ExperienceDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<main className="narrow-shell"><p className="page-description">Loading interview experience...</p></main>}>
      <ExperienceDetail params={params} />
    </Suspense>
  );
}

async function ExperienceDetail({ params }: Props) {
  await connection();
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();

  const { data, error } = await (await api()).GET("/experiences/{id}", { params: { path: { id } } });
  if (error || !data) notFound();
  const isOwner = data.owner_id === user.id;

  return (
    <main className="narrow-shell">
      <Link className="reader-back" href="/experiences">← Back to experiences</Link>
      <article className="reader-card experience-detail">
        <header className="experience-detail-header">
          <p className="eyebrow">{isOwner ? "Your interview experience" : "Community interview experience"}</p>
          <h1 className="reader-title">{data.company}</h1>
          <p className="experience-position">{data.position}</p>
        </header>

        {isOwner && (
          <div className="reader-actions">
            <span className="type-badge">Your entry</span>
            <div className="form-actions">
              <Link className="button button-secondary" href={`/experiences/${data.id}/edit`}>Edit experience</Link>
              <ConfirmActionForm
                action={deleteExperience.bind(null, data.id)}
                title="Delete this experience?"
                description="This interview experience and its questions will be permanently removed."
                confirmLabel="Delete experience"
                buttonLabel="Delete experience"
                buttonClassName="button button-danger"
              />
            </div>
          </div>
        )}

        <section className="experience-content-section">
          <h2 className="reader-section-title">Interview experience</h2>
          <div className="experience-body">
            <RichText value={experienceContentForEditor(data.experience)} />
          </div>
        </section>

        <section className="experience-content-section">
          <h2 className="reader-section-title">Questions asked</h2>
          {data.questions ? (
            <div className="experience-body experience-questions">
              <RichText value={experienceContentForEditor(data.questions)} />
            </div>
          ) : (
            <p className="experience-no-questions">No questions were added to this experience.</p>
          )}
        </section>
      </article>
    </main>
  );
}
