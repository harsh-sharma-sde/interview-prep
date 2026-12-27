"use client";
import { useState } from "react";
import RichText from "./RichText";
import type { Blog, Lang } from "@/lib/types";

export default function BlogView({ blog, isAdmin = false }: { blog: Blog; isAdmin?: boolean }) {
  const [lang, setLang] = useState<Lang>("en");
  const typeLabel = {
    prep: "Prep guide",
    company: "Company interview",
    topic: "Topic preparation",
  }[blog.type];

  return (
    <article className="reader-article">
      <header>
        <span className="type-badge">{typeLabel}</span>
        <h1 className="reader-title">{blog.title}</h1>
        {blog.type === "company" && (
          <div className="reader-meta">
            {blog.company && <span>{blog.company}</span>}
            {blog.role && <span>{blog.role}</span>}
          </div>
        )}
      </header>

      {blog.type === "company" && blog.jd && (
        <section className="reader-section">
          <h2 className="reader-section-title">Job description</h2>
          <RichText value={blog.jd} />
        </section>
      )}

      <div className="reader-language-row">
        <div>
          <p className="eyebrow">Choose your language</p>
          <p className="language-hint">Switch between English and Hinglish answers.</p>
        </div>
        <button
          type="button"
          className="language-switch"
          aria-pressed={lang === "hi"}
          onClick={() => setLang(lang === "en" ? "hi" : "en")}
        >
          {lang === "en" ? "Read in Hinglish" : "Read in English"}
          <span aria-hidden="true">↔</span>
        </button>
      </div>

      {blog.sections.map((section, s) => (
        <section key={s} className="reader-section">
          <div className="reader-section-heading">
            {section.name && <h2 className="reader-section-title">{section.name}</h2>}
            {isAdmin && section.visibility === "private" && <span className="visibility-badge is-private">Private section</span>}
          </div>
          <div className="qa-list">
            {section.qas.map((qa, q) => (
              <details key={q} className="qa-accordion">
                <summary>
                  <span className="qa-question">
                    <RichText key={lang} value={qa.question[lang] || qa.question.en} />
                  </span>
                  {isAdmin && qa.question.visibility === "private" && <span className="visibility-badge is-private">Private question</span>}
                </summary>
                <div className="qa-answer">
                  {isAdmin && qa.answer.visibility === "private" && <span className="visibility-badge is-private">Private answer</span>}
                  {!isAdmin && qa.answer.visibility === "private"
                    ? <p className="private-content-note">This answer is private.</p>
                    : <RichText key={lang} value={qa.answer[lang] || qa.answer.en} />}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </article>
  );
}
