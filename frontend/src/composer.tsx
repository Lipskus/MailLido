import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useTranslation } from "react-i18next";

export function Composer({
  initial,
  onChange,
}: {
  initial: string;
  onChange: (text: string, html: string) => void;
}) {
  const { t } = useTranslation();
  const editor = useEditor({
    extensions: [StarterKit],
    content: initial,
    onUpdate: ({ editor }) =>
      onChange(editor.getText({ blockSeparator: "\n\n" }), editor.getHTML()),
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-label": t("Treść wiadomości"),
        "aria-multiline": "true",
      },
    },
  });
  return (
    <div className="composer">
      <div
        className="member-actions"
        role="toolbar"
        aria-label={t("Formatowanie wiadomości")}
      >
        <button
          type="button"
          className="text-button"
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          {t("Pogrubienie")}
        </button>
        <button
          type="button"
          className="text-button"
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          {t("Kursywa")}
        </button>
        <button
          type="button"
          className="text-button"
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          {t("Lista")}
        </button>
        <button
          type="button"
          className="text-button"
          onClick={() => editor?.chain().focus().undo().run()}
        >
          {t("Cofnij")}
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
