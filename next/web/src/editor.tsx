import { Fragment, type ReactNode } from "react";
import type { JSONContent } from "@tiptap/core";
import type { Model } from "./data";
export function RichPreview({
  doc,
  resolve,
}: {
  doc: JSONContent;
  resolve: (v: string) => string;
}) {
  function render(node: JSONContent): ReactNode {
    const children = node.content?.map((child, i) => (
      <Fragment key={i}>{render(child)}</Fragment>
    ));
    switch (node.type) {
      case "text": {
        let value: ReactNode = resolve(node.text ?? "");
        for (const mark of node.marks ?? []) {
          if (mark.type === "bold") value = <strong>{value}</strong>;
          if (mark.type === "italic") value = <em>{value}</em>;
          if (mark.type === "underline") value = <u>{value}</u>;
        }
        return value;
      }
      case "hardBreak":
        return <br />;
      case "paragraph":
        return (
          <span className="preview-line">
            {children?.length ? children : <br />}
          </span>
        );
      case "bulletList":
        return <ul>{children}</ul>;
      case "orderedList":
        return <ol start={Number(node.attrs?.start) || 1}>{children}</ol>;
      case "listItem":
        return <li>{children}</li>;
      default:
        return children;
    }
  }
  return <>{render(doc)}</>;
}

export function Signature({ m, lang }: { m: Model; lang: string }) {
  const key = m.signature[lang]?.trim() ? lang : "PL";
  const doc = m.richSignature[key];
  return doc ? (
    <RichPreview doc={doc} resolve={(v) => v} />
  ) : (
    <>{m.signature[key]}</>
  );
}
