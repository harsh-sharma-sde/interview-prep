"use client";
import { useState, useTransition } from "react";
import RichText from "./RichText";
import ConfirmDialog from "./ConfirmDialog";
import { saveBlog } from "@/lib/actions";
import type { BlogInput, QA, Section, Visibility } from "@/lib/types";

const newQA = (): QA & { key: string } => ({
  key: crypto.randomUUID(),
  question: { en: "", hi: "", visibility: "public" },
  answer: { en: "", hi: "", visibility: "public" },
});
type Keyed = Section & { key?: string };
const newSection = (): Keyed => ({ key: crypto.randomUUID(), name: "", visibility: "public", qas: [newQA()] });
const empty: BlogInput = {
  type: "prep",
  title: "",
  company: "",
  role: "",
  jd: "",
  sections: [{
    name: "",
    visibility: "public",
    qas: [{
      question: { en: "", hi: "", visibility: "public" },
      answer: { en: "", hi: "", visibility: "public" },
    }],
  }],
};
const input = "form-control";

function VisibilitySelect({ label, value, onChange }: { label: string; value: Visibility; onChange: (value: Visibility) => void }) {
  return (
    <label className="visibility-field">
      {label}
      <select
        className="form-control visibility-select"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          if (next === "public" || next === "private") onChange(next);
        }}
      >
        <option value="public">Public — visible to learners</option>
        <option value="private">Private — admins only</option>
      </select>
    </label>
  );
}

export default function BlogForm({ initial = empty, id }: { initial?: BlogInput; id?: number }) {
  const [blog, setBlog] = useState(initial);
  const [error, setError] = useState("");
  const [questionToDelete, setQuestionToDelete] = useState<{ section: number; question: number } | null>(null);
  const [pending, start] = useTransition();
  const set = (patch: Partial<BlogInput>) => setBlog((b) => ({ ...b, ...patch }));
  // editors keep their first onChange, so always update from the latest state
  const edit = (fn: (s: Keyed[]) => void) => setBlog((b) => {
    const sections = structuredClone(b.sections);
    fn(sections);
    return { ...b, sections };
  });

  return (
    <form className="blog-form" onSubmit={(e) => {
      e.preventDefault();
      if (blog.sections.some((section) => section.qas.length === 0)) {
        setError("Each section needs at least one question. Add one before saving.");
        return;
      }
      setError("");
      start(async () => setError((await saveBlog(blog, id)) ?? ""));
    }}>
      <label className="form-field">
        Content type
        <select className={input} value={blog.type} onChange={(e) => set({ type: e.target.value as BlogInput["type"] })}>
          <option value="prep">Prep blog</option>
          <option value="company">Company interview questions</option>
          <option value="topic">Topic-wise preparation</option>
        </select>
      </label>
      <label className="form-field">
        Title or subject
        <input className={input} placeholder="e.g. Data structures interview guide" required value={blog.title} onChange={(e) => set({ title: e.target.value })} />
      </label>
      {blog.type === "company" && <>
        <div className="form-grid">
          <label className="form-field">
            Company
            <input className={input} placeholder="e.g. Acme" required value={blog.company} onChange={(e) => set({ company: e.target.value })} />
          </label>
          <label className="form-field">
            Role
            <input className={input} placeholder="e.g. Frontend engineer" required value={blog.role} onChange={(e) => set({ role: e.target.value })} />
          </label>
        </div>
        <RichText label="Job description" value={blog.jd ?? ""} onChange={(jd) => set({ jd })} />
      </>}

      {blog.sections.map((section: Keyed, s) => (
        <fieldset key={section.key ?? s} className="section-card">
          <legend className="section-legend">{blog.type === "topic" ? `Topic ${s + 1}` : `Question set ${s + 1}`}</legend>
          <VisibilitySelect
            label="Section visibility"
            value={section.visibility}
            onChange={(visibility) => edit((d) => { d[s].visibility = visibility; })}
          />
          {blog.type === "topic" && (
            <label className="form-field">
              Topic name
              <input className={input} placeholder="e.g. Arrays and strings" required value={section.name} onChange={(e) => edit((d) => { d[s].name = e.target.value; })} />
            </label>
          )}
          {section.qas.map((qa: QA & { key?: string }, q) => (
            <div key={qa.key ?? q} className="qa-editor">
              <div className="qa-editor-heading">
                <span className="qa-editor-title">
                  <span className="qa-number">{q + 1}</span>
                  Question and answer
                </span>
                <button
                  type="button"
                  className="form-action-delete"
                  onClick={() => setQuestionToDelete({ section: s, question: q })}
                  aria-label={`Delete question ${q + 1}`}
                >
                  Delete
                </button>
              </div>
              <div className="visibility-controls">
                <VisibilitySelect
                  label="Question visibility"
                  value={qa.question.visibility}
                  onChange={(visibility) => edit((d) => { d[s].qas[q].question.visibility = visibility; })}
                />
                <VisibilitySelect
                  label="Answer visibility"
                  value={qa.answer.visibility}
                  onChange={(visibility) => edit((d) => { d[s].qas[q].answer.visibility = visibility; })}
                />
              </div>
              {(["question", "answer"] as const).flatMap((part) => (["en", "hi"] as const).map((lang) => (
                <RichText key={part + lang} label={`${part === "question" ? "Question" : "Answer"} (${lang === "en" ? "English" : "Hinglish"})`}
                  value={qa[part][lang] ?? ""} onChange={(html) => edit((d) => { d[s].qas[q][part][lang] = html; })} />
              )))}
            </div>
          ))}
          {section.qas.length === 0 && (
            <p className="empty-questions">No questions yet. Add one before saving this section.</p>
          )}
          <button type="button" className="form-action-link" onClick={() => edit((d) => { d[s].qas.push(newQA()); })}>+ Add question</button>
        </fieldset>
      ))}
      {blog.type === "topic" && <button type="button" className="form-action-link" onClick={() => edit((d) => { d.push(newSection()); })}>+ Add topic</button>}
      {error && <p role="alert" className="error-message">{error}</p>}
      <div className="form-actions">
        <button type="submit" disabled={pending} className="button button-primary">{pending ? "Saving…" : "Save guide"}</button>
      </div>
      <ConfirmDialog
        open={questionToDelete !== null}
        title="Delete this question?"
        description="This also removes its English and Hinglish answers. This action cannot be undone."
        confirmLabel="Delete question"
        onCancel={() => setQuestionToDelete(null)}
        onConfirm={() => {
          if (!questionToDelete) return;
          edit((d) => { d[questionToDelete.section].qas.splice(questionToDelete.question, 1); });
          setQuestionToDelete(null);
        }}
      />
    </form>
  );
}
