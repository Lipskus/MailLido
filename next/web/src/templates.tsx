import { useState } from "react";
import {
  B,
  Box,
  Entry,
  F,
  Heading,
  Link,
  Note,
  Row,
  SearchBox,
  Table,
  Tabs,
  useApp,
} from "./ui";
import { RichEditor } from "./rich";
import { RichPreview } from "./editor";
import type { Template, Revision } from "./templateData";
import { localDate } from "./agenda";

const categories = ["Sprzedaż", "Obsługa klienta", "Marketing", "Produkt"];
export function Templates() {
  const { m, p, go, ask } = useApp();
  const [folder, Fold] = useState(0),
    [chosen, pick] = useState(0),
    [version, V] = useState(-1),
    [lang, L] = useState("Wszystkie języki"),
    [category, C] = useState("Wszystkie kategorie"),
    [query, Q] = useState(""),
    [edit, E] = useState<Template | null>(null),
    [error, fail] = useState("");
  const rows = m.templates
    .map((t, i) => ({ ...t, i }))
    .filter(
      (t) =>
        t.folder === folder &&
        (lang === "Wszystkie języki" || t.lang === lang) &&
        (category === "Wszystkie kategorie" || t.category === category) &&
        t.name.toLowerCase().includes(query.trim().toLowerCase()),
    );
  const current = rows.find((x) => x.i === chosen) ?? rows[0];
  const revision = current?.versions[version] ?? current?.versions.at(-1);
  const creating = edit?.versions.length === 1 && edit.versions[0].date === "";
  function draft(t?: Template) {
    fail("");
    E(
      t && revision
        ? { ...t, versions: [...t.versions, { ...revision, date: "draft" }] }
        : {
            name: "",
            category: categories[0],
            folder: 0,
            lang: m.lang,
            versions: [{ text: "", topic: "", date: "" }],
          },
    );
  }
  function reset() {
    L("Wszystkie języki");
    C("Wszystkie kategorie");
    Q("");
    V(-1);
  }
  if (edit) {
    const item = edit.versions.at(-1)!;
    function set(change: Partial<Revision>) {
      E({
        ...edit!,
        versions: [...edit!.versions.slice(0, -1), { ...item, ...change }],
      });
    }
    return (
      <>
        <Heading actions={<B on={() => E(null)}>Anuluj</B>}>
          {creating ? "Nowy szablon" : "Nowa wersja"}
        </Heading>
        <div className="split">
          <div>
            <F
              label="Temat szablonu"
              value={item.topic}
              change={(topic) => set({ topic })}
            />
            <RichEditor
              text={item.text}
              doc={item.doc}
              change={(text, doc) => set({ text, doc })}
              hideSignature
            />
          </div>
          <Box title="Szczegóły" tone="tint">
            {creating ? (
              <>
                <F
                  label="Nazwa szablonu"
                  value={edit.name}
                  change={(name) => E({ ...edit, name })}
                />
                <F
                  label="Język"
                  options={Object.keys(m.drafts)}
                  value={edit.lang}
                  change={(lang) => E({ ...edit, lang })}
                />
                <F
                  label="Kategoria"
                  options={categories}
                  value={edit.category}
                  change={(category) => E({ ...edit, category })}
                />
              </>
            ) : (
              <Entry title={edit.name}>{edit.lang}</Entry>
            )}
            {error && <Note>{error}</Note>}
            <B
              primary
              on={() => {
                const name = edit.name.trim();
                if (!name || !item.text.trim() || !item.topic.trim())
                  return fail("Uzupełnij nazwę, temat i treść.");
                if (
                  creating &&
                  m.templates.some(
                    (t) =>
                      t.folder === 0 &&
                      t.lang === edit.lang &&
                      t.name.toLowerCase() === name.toLowerCase(),
                  )
                )
                  return fail("Taka nazwa już istnieje w tym języku.");
                const templates = [...m.templates],
                  i = creating ? templates.length : current.i;
                templates[i] = {
                  name,
                  lang: edit.lang,
                  folder: 0,
                  category: edit.category,
                  versions: [
                    ...edit.versions.slice(0, -1),
                    { ...item, date: localDate() },
                  ],
                };
                p({ templates }, "Zapisano wersję");
                pick(i);
                reset();
                Fold(0);
                E(null);
              }}
            >
              Zapisz wersję
            </B>
          </Box>
        </div>
      </>
    );
  }
  function apply() {
    const step = m.templateStep,
      lang = current.lang,
      key = step + ":" + lang,
      rich = { ...m.rich };
    if (revision.doc) rich[key] = revision.doc;
    else delete rich[key];
    p({
      approved: false,
      lang,
      rich,
      editorStep: step,
      templateStep: 0,
      values: {
        ...m.values,
        ["subject:" + key]: revision.topic,
        ...(step ? { [step + lang]: revision.text } : {}),
      },
      ...(!step
        ? {
            drafts: { ...m.drafts, [lang]: revision.text },
            ...(lang === "PL" ? { topic: revision.topic } : {}),
          }
        : {}),
    });
    go(7);
  }
  return (
    <>
      <Heading
        actions={
          <B add on={() => draft()}>
            Nowy szablon
          </B>
        }
      >
        Szablony wiadomości
      </Heading>
      <Tabs
        items={["Moje szablony", "Szablony zespołu", "Biblioteka MailLido"]}
        value={folder}
        on={(i) => {
          Fold(i);
          reset();
        }}
      />
      <div className="two">
        <div>
          <Row>
            <F
              label="Język"
              value={lang}
              options={["Wszystkie języki", ...Object.keys(m.drafts)]}
              change={(x) => {
                L(x);
                V(-1);
              }}
            />
            <F
              label="Kategoria"
              options={["Wszystkie kategorie", ...categories]}
              value={category}
              change={(x) => {
                C(x);
                V(-1);
              }}
            />
            <SearchBox
              value={query}
              on={(x) => {
                Q(x);
                V(-1);
              }}
            />
          </Row>
          <Table
            head="Nazwa szablonu|Język|Kategoria|Wersja|Zmodyfikowano"
            rows={rows.map((t) => [
              <Link
                on={() => {
                  pick(t.i);
                  V(-1);
                }}
              >
                {t.i === current.i ? <strong>{t.name}</strong> : t.name}
              </Link>,
              t.lang,
              t.category,
              "v" + t.versions.length,
              t.versions.at(-1)!.date,
            ])}
          />
          {!rows.length && <p>Brak szablonów</p>}
        </div>
        {revision && (
          <Box tone="tint" title="Podgląd szablonu">
            <F
              label="Historia wersji"
              value={"v" + (current.versions.indexOf(revision) + 1)}
              options={current.versions.map((_, j) => "v" + (j + 1))}
              change={(x) => V(Number(x.slice(1)) - 1)}
            />
            <h3>{revision.topic}</h3>
            <pre>
              {revision.doc ? (
                <RichPreview doc={revision.doc} resolve={(x) => x} />
              ) : (
                revision.text
              )}
            </pre>
            <Row>
              {!folder && <B on={() => draft(current)}>Nowa wersja</B>}
              <B
                primary
                disabled={!m.contactNames.length || !m.campaign}
                on={() =>
                  ask(
                    "Zastąpić treść kroku?",
                    {},
                    apply,
                    "Zastosuj",
                    m.campaign +
                      " · " +
                      current.lang +
                      " · krok " +
                      (m.templateStep + 1),
                  )
                }
              >
                Użyj szablonu
              </B>
            </Row>
            {(!m.contactNames.length || !m.campaign) && (
              <p>Najpierw wybierz kampanię z kontaktami.</p>
            )}
          </Box>
        )}
      </div>
    </>
  );
}
