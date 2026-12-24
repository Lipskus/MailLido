import { flushSync } from "react-dom";
import { useRef } from "react";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  RemoveFormatting,
} from "lucide-react";
import { B } from "./ui";

const tokens = /(\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*)/g;
function unwrap(part: string) {
  const width = part.startsWith("**") || part.startsWith("__") ? 2 : 1;
  return part.slice(width, -width);
}
export function Formatted({ text }: { text: string }) {
  return (
    <>
      {text
        .split(tokens)
        .map((part, i) =>
          i % 2 === 0 ? (
            part
          ) : part.startsWith("**") ? (
            <strong key={i}>{unwrap(part)}</strong>
          ) : part.startsWith("__") ? (
            <u key={i}>{unwrap(part)}</u>
          ) : (
            <em key={i}>{unwrap(part)}</em>
          ),
        )}
    </>
  );
}
export function Editor({
  value,
  change,
  signature = false,
}: {
  signature?: boolean;
  value: string;
  change: (v: string) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  function edit(action: string) {
    const input = ref.current!;
    const a = input.selectionStart,
      b = input.selectionEnd;
    const selection = value.slice(a, b);
    let result = selection,
      offset = 0;
    if (action.startsWith("{")) result = action;
    else if (action === "clear")
      result = selection.replace(tokens, unwrap).replace(/^(?:•|\d+\.) /gm, "");
    else if (action === "list" || action === "numbers")
      result = selection
        .split("\n")
        .map((s, i) => (action === "list" ? "• " : String(i + 1) + ". ") + s)
        .join("\n");
    else {
      offset = action.length;
      result = action + selection + action;
    }
    flushSync(() => change(value.slice(0, a) + result + value.slice(b)));
    input.focus();

    input.setSelectionRange(
      action.startsWith("{") ? a + result.length : a + offset,
      a + result.length - offset,
    );
  }
  const tools = [
    ["**", "Pogrubienie", Bold],
    ["*", "Kursywa", Italic],
    ["__", "Podkreślenie", Underline],
    ["list", "Wypunktowanie", List],
    ["numbers", "Numerowanie", ListOrdered],
    ["clear", "Usuń formatowanie", RemoveFormatting],
  ] as const;
  return (
    <div className="draft-editor">
      <div role="group" aria-label="Formatowanie">
        {tools.map(([action, label, Icon]) => (
          <button
            key={action}
            aria-label={label}
            title={label}
            onClick={() => edit(action)}
          >
            <Icon size={18} />
          </button>
        ))}
        {!signature &&
          ["{{firma}}", "{{imię}}"].map((x) => (
            <button key={x} onClick={() => edit(x)}>
              {x}
            </button>
          ))}
        {!signature && <B to={18}>Stopka</B>}
      </div>
      <textarea
        aria-label={signature ? "Stopka" : "Treść wiadomości"}
        ref={ref}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </div>
  );
}
