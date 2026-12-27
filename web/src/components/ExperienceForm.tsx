"use client";
import { useState, useTransition } from "react";
import { saveExperience } from "@/lib/actions";
import type { ExperienceInput } from "@/lib/types";
import RichText from "./RichText";
import { experienceContentForEditor, hasExperienceText } from "@/lib/experience-content";

const empty: ExperienceInput = { company: "", position: "", experience: "", questions: "" };

export default function ExperienceForm({ initial = empty, id }: { initial?: ExperienceInput; id?: number }) {
  const [values, setValues] = useState(() => ({
    ...initial,
    experience: experienceContentForEditor(initial.experience),
    questions: experienceContentForEditor(initial.questions),
  }));
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const update = (patch: Partial<ExperienceInput>) => setValues((current) => ({ ...current, ...patch }));

  return (
    <form
      className="experience-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (!values.company.trim() || !values.position.trim() || !hasExperienceText(values.experience)) {
          setError("Add a company, position, and experience before saving.");
          return;
        }
        if (values.experience.length > 12000 || values.questions.length > 12000) {
          setError("Keep each rich text field to 12,000 characters or fewer.");
          return;
        }
        setError("");
        start(async () => setError((await saveExperience(values, id)) ?? ""));
      }}
    >
      <div className="form-grid">
        <label className="form-field">
          Company
          <input
            className="form-control"
            name="company"
            value={values.company}
            onChange={(event) => update({ company: event.target.value })}
            maxLength={160}
            placeholder="e.g. Acme"
            required
          />
        </label>
        <label className="form-field">
          Position
          <input
            className="form-control"
            name="position"
            value={values.position}
            onChange={(event) => update({ position: event.target.value })}
            maxLength={160}
            placeholder="e.g. Backend engineer"
            required
          />
        </label>
      </div>

      <div className="experience-rich-field experience-rich-experience">
        <RichText
          label="Your interview experience"
          value={values.experience}
          onChange={(experience) => update({ experience })}
          required
        />
        <p className="experience-editor-hint">Describe the interview rounds, what went well, and what you learned.</p>
      </div>

      <aside className="experience-prompt">
        <span className="experience-prompt-icon" aria-hidden="true">?</span>
        <div>
          <strong>Save the questions you were asked</strong>
          <p>You can store interview questions here so others can prepare for similar interviews.</p>
        </div>
      </aside>

      <div className="experience-rich-field experience-rich-questions">
        <RichText
          label="Questions asked (optional)"
          value={values.questions}
          onChange={(questions) => update({ questions })}
        />
        <p className="experience-editor-hint">Add questions as paragraphs or use the list button to organize them.</p>
      </div>

      {error && <p role="alert" className="error-message">{error}</p>}
      <div className="form-actions">
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? "Saving…" : id ? "Save changes" : "Share experience"}
        </button>
      </div>
    </form>
  );
}
