const editorMarkup = /<(?:p|br|strong|em|s|ul|ol|li|pre|code|h[1-6]|blockquote)\b/i;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function experienceContentForEditor(value: string) {
  if (!value || editorMarkup.test(value)) return value;
  return value
    .split(/\r?\n/)
    .map((line) => line ? `<p>${escapeHtml(line)}</p>` : "<p><br></p>")
    .join("");
}

export function experienceContentAsText(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|li|h[1-6]|pre|blockquote)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;|&#160;|&#xA0;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

export function experienceQuestionCount(value: string) {
  return experienceContentAsText(value).split(/\r?\n/).filter((line) => line.trim()).length;
}

export function hasExperienceText(value: string) {
  return experienceContentAsText(value).replace(/[\u00a0\s]/g, "").length > 0;
}
