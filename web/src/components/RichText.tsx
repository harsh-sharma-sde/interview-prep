"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import CodeBlock from "@tiptap/extension-code-block-lowlight";
import { createLowlight } from "lowlight";
import java from "highlight.js/lib/languages/java";
import python from "highlight.js/lib/languages/python";
import javascript from "highlight.js/lib/languages/javascript";
import cpp from "highlight.js/lib/languages/cpp";

const lowlight = createLowlight({ java, python, javascript, cpp });

type Props = { value: string; onChange?: (html: string) => void; label?: string; required?: boolean };

export default function RichText({ value, onChange, label, required }: Props) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ codeBlock: false }), CodeBlock.configure({ lowlight })],
    content: value,
    editable: !!onChange,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-label": label ?? "Rich text content",
        "aria-multiline": "true",
        "aria-required": required ? "true" : "false",
      },
    },
    onUpdate: ({ editor }) => onChange?.(editor.isEmpty ? "" : editor.getHTML()),
  });
  if (!editor) return null;
  if (!onChange) return <div className="reader-copy"><EditorContent editor={editor} /></div>;

  const btn = (active: boolean) => `toolbar-button${active ? " is-active" : ""}`;
  const run = () => editor.chain().focus();
  return (
    <div className="rich-text">
      <p className="rich-text-label">{label}</p>
      <div className="editor-toolbar" role="toolbar" aria-label={`${label} formatting`}>
        <button type="button" aria-label="Bold" aria-pressed={editor.isActive("bold")} className={btn(editor.isActive("bold"))} onClick={() => run().toggleBold().run()}>Bold</button>
        <button type="button" aria-label="Italic" aria-pressed={editor.isActive("italic")} className={btn(editor.isActive("italic"))} onClick={() => run().toggleItalic().run()}>Italic</button>
        <button type="button" aria-label="Bulleted list" aria-pressed={editor.isActive("bulletList")} className={btn(editor.isActive("bulletList"))} onClick={() => run().toggleBulletList().run()}>List</button>
        {["java", "python", "javascript", "cpp"].map((language) => (
          <button type="button" key={language} aria-label={`Insert ${language} code block`}
            aria-pressed={editor.isActive("codeBlock", { language })} className={btn(editor.isActive("codeBlock", { language }))}
            onClick={() => run().toggleCodeBlock({ language }).run()}>{language}</button>
        ))}
      </div>
      <div className="editor-surface"><EditorContent editor={editor} /></div>
    </div>
  );
}
