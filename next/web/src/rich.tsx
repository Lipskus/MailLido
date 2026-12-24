import type { JSONContent } from "@tiptap/core";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  RemoveFormatting,
  Undo2,
  Redo2,
} from "lucide-react";
import { B } from "./ui";

function fromText(text: string): JSONContent {
  return {
    type: "doc",
    content: text.split("\n").map((line) => ({
      type: "paragraph",
      content: line ? [{ type: "text", text: line }] : [],
    })),
  };
}
export function RichEditor({
  text,
  signature = false,
  hideSignature = false,
  doc,
  change,
}: {
  text: string;
  signature?: boolean;
  hideSignature?: boolean;
  doc?: JSONContent;
  change: (text: string, doc: JSONContent) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        code: false,
        codeBlock: false,
        blockquote: false,
        heading: false,
        horizontalRule: false,
        link: false,
        strike: false,
        trailingNode: false,
      }),
    ],
    content: doc ?? fromText(text),
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-label": signature ? "Stopka" : "Treść wiadomości",
        "aria-multiline": "true",
      },
    },
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor }) =>
      change(editor.getText({ blockSeparator: "\n" }), editor.getJSON()),
  });
  if (!editor) return null;
  const tools = [
    [
      "bold",
      "Pogrubienie",
      Bold,
      () => editor.chain().focus().toggleBold().run(),
    ],
    [
      "italic",
      "Kursywa",
      Italic,
      () => editor.chain().focus().toggleItalic().run(),
    ],
    [
      "underline",
      "Podkreślenie",
      Underline,
      () => editor.chain().focus().toggleUnderline().run(),
    ],
    [
      "bulletList",
      "Wypunktowanie",
      List,
      () => editor.chain().focus().toggleBulletList().run(),
    ],
    [
      "orderedList",
      "Numerowanie",
      ListOrdered,
      () => editor.chain().focus().toggleOrderedList().run(),
    ],
    [
      "",
      "Usuń formatowanie",
      RemoveFormatting,
      () => editor.chain().focus().unsetAllMarks().clearNodes().run(),
    ],
    ["", "Cofnij", Undo2, () => editor.chain().focus().undo().run()],
    ["", "Ponów", Redo2, () => editor.chain().focus().redo().run()],
  ] as const;
  return (
    <div className="draft-editor">
      <div role="group" aria-label="Formatowanie">
        {tools.map(([key, label, Icon, command]) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            title={label}
            aria-pressed={key ? editor.isActive(key) : undefined}
            onMouseDown={(e) => e.preventDefault()}
            onClick={command}
          >
            <Icon size={18} />
          </button>
        ))}
        {!signature &&
          ["{{firma}}", "{{imię}}"].map((x) => (
            <button
              key={x}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                editor
                  .chain()
                  .focus()
                  .insertContent({ type: "text", text: x })
                  .run()
              }
            >
              {x}
            </button>
          ))}
        {!signature && !hideSignature && <B to={18}>Stopka</B>}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
