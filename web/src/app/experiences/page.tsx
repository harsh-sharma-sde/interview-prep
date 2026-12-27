import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { api, requireUser } from "@/lib/api";
import { experienceContentAsText, experienceQuestionCount } from "@/lib/experience-content";

export default function ExperiencesPage() {
  return (
    <Suspense fallback={<main className="page-shell"><p className="page-description">Loading interview experiences...</p></main>}>
      <ExperienceLibrary />
    </Suspense>
  );
}

async function ExperienceLibrary() {
  await connection();
  const user = await requireUser();
  const { data } = await (await api()).GET("/experiences");

  return (
    <main className="page-shell">
      <section className="home-hero experience-hero" aria-labelledby="experiences-title">
        <div className="hero-copy">
          <p className="hero-kicker">Learn from real interviews</p>
          <h1 id="experiences-title" className="hero-title">Interview experiences, shared.</h1>
          <p className="hero-description">Read what candidates experienced, what they learned, and the questions they were asked.</p>
        </div>
        <div className="hero-actions">
          <Link className="button button-primary" href="/experiences/new">Share your experience <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <aside className="experience-sharing-note">
        Experiences are visible to signed-in users. You can edit or remove your own entries.
      </aside>

      {!data ? (
        <div className="empty-state" role="alert">
          <strong>Could not load interview experiences</strong>
          <span>Please try again in a moment.</span>
        </div>
      ) : data.length === 0 ? (
        <div className="empty-state experience-empty">
          <strong>Be the first to share an interview experience</strong>
          <span>Help someone else prepare by sharing the company, position, interview process, and questions.</span>
          <Link className="button button-primary" href="/experiences/new">Add an experience</Link>
        </div>
      ) : (
        <section className="library-section" aria-label="Community interview experiences">
          <div className="library-toolbar">
            <div>
              <p className="eyebrow">Candidate stories</p>
              <h2 className="section-title">Recent experiences</h2>
            </div>
            <span className="experience-count">{data.length} {data.length === 1 ? "experience" : "experiences"}</span>
          </div>
          <ul className="experience-grid">
            {data.map((experience) => {
              const questionCount = experienceQuestionCount(experience.questions);
              return (
                <li key={experience.id}>
                  <Link className="experience-card" href={`/experiences/${experience.id}`}>
                    <div className="post-card-top">
                      <span className="type-badge">{experience.owner_id === user.id ? "Your experience" : "Community experience"}</span>
                      <span className="post-arrow" aria-hidden="true">↗</span>
                    </div>
                    <h2 className="post-title">{experience.company}</h2>
                    <p className="experience-position">{experience.position}</p>
                    <p className="experience-excerpt">{experienceContentAsText(experience.experience)}</p>
                    <div className="post-card-foot">
                      <span>{questionCount ? `${questionCount} ${questionCount === 1 ? "question" : "questions"} shared` : "No questions listed"}</span>
                      <span>Read story <span aria-hidden="true">→</span></span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}
