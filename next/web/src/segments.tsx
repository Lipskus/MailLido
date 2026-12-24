import { useState } from "react";
import {
  B,
  Box,
  F,
  Row,
  Entry,
  Heading,
  Link,
  Person,
  Toggle,
  useApp,
  Tag,
  Note,
} from "./ui";
import { blankAudience, members, type Rule, type Audience } from "./audience";
import { toggle } from "./data";

export function Segments() {
  const { m, p, go, ask } = useApp();
  const groups = m.audiences;
  const [index, select] = useState(
    groups.findIndex((g) => g.name === m.segment),
  );
  const [draft, set] = useState(groups[index] ?? blankAudience(""));
  const matches = members(m, draft);
  const valid =
    draft.name.trim() &&
    draft.name.trim().length <= 100 &&
    (!draft.manual || draft.members.length <= 500) &&
    !groups.some(
      (g, i) =>
        i !== index && g.name.toLowerCase() === draft.name.trim().toLowerCase(),
    ) &&
    (draft.manual ||
      draft.rules.every((section) =>
        section.every((r) => r.value.trim() && r.value.trim().length <= 160),
      ));
  const update = (patch: Partial<Audience>) => set({ ...draft, ...patch });
  function section(i: number, rules: Rule[]) {
    update({
      rules: draft.rules
        .map((s, k) => (k === i ? rules : s))
        .filter((s) => s.length),
    });
  }
  function relink(name: string) {
    const old = groups[index]?.name;
    if (!old) return {};
    function patch(c: { segment: string; groups: boolean[] }) {
      return c.segment === old
        ? {
            segment: name,
            groups: name
              ? c.groups
              : c.groups.map((enabled, i) => (i === 1 ? false : enabled)),
          }
        : {};
    }
    return {
      ...patch(m),
      campaignStore: Object.fromEntries(
        Object.entries(m.campaignStore).map(([key, c]) => [
          key,
          { ...c, ...patch(c) },
        ]),
      ),
    };
  }
  function remove() {
    ask(
      "Usunąć segment?",
      {},
      () => {
        const audiences = groups.filter((_, i) => i !== index);
        p({ audiences, ...relink(""), approved: false }, "Usunięto segment");
        select(-1);
        set(blankAudience(""));
      },
      "Usuń segment",
      groups[index].name +
        " · Usuniesz źródło z kampanii. Kontakty pozostaną w katalogu.",
    );
  }
  function save(use: boolean) {
    if (!valid) return;
    const group = { ...draft, name: draft.name.trim() };
    const audiences =
      index < 0
        ? [...groups, group]
        : groups.map((g, i) => (i === index ? group : g));
    p(
      {
        audiences,
        ...relink(group.name),
        approved: false,
        ...(use
          ? { groups: [false, true, false], segment: group.name }
          : m.segment === groups[index]?.name
            ? { segment: group.name }
            : {}),
      },
      "Zapisano segment",
    );
    if (use) go(6);
    else {
      select(index < 0 ? groups.length : index);
      set(group);
    }
  }
  return (
    <>
      <Heading
        actions={
          <>
            <B
              add
              on={() => {
                select(-1);
                set(blankAudience("", true));
              }}
            >
              Nowa grupa
            </B>
            <B
              primary
              add
              on={() => {
                select(-1);
                set(blankAudience(""));
              }}
            >
              Nowy segment
            </B>
          </>
        }
      >
        Grupy i segmenty
      </Heading>
      <div className="three">
        <Box title="Zapisane">
          {groups.map((group, i) => (
            <Entry
              key={group.name}
              title={
                <Link
                  on={() => {
                    select(i);
                    set(group);
                  }}
                >
                  {group.name}
                </Link>
              }
              sub={group.manual ? "Grupa ręczna" : "Segment dynamiczny"}
            >
              <Tag>{members(m, group).length}</Tag>
            </Entry>
          ))}
        </Box>
        <Box title={draft.manual ? "Grupa ręczna" : "Warunki segmentu"}>
          <F
            label="Nazwa"
            value={draft.name}
            change={(name) => update({ name })}
          />
          {draft.manual
            ? m.contactNames.map(
                (name, j) =>
                  !m.values["merged:" + j] && (
                    <Entry
                      key={j}
                      title={
                        <Toggle
                          label={name}
                          value={matches.includes(j)}
                          on={() => update({ members: toggle(matches, j) })}
                        />
                      }
                    >
                      {m.companies[j]}
                    </Entry>
                  ),
              )
            : draft.rules.map((rules, i) => (
                <div key={i}>
                  {i > 0 && <strong>LUB</strong>}
                  <div className="rule-set">
                    {rules.map((r, j) => {
                      const edit = (patch: Partial<Rule>) =>
                        section(
                          i,
                          rules.map((v, k) =>
                            k === j ? { ...v, ...patch } : v,
                          ),
                        );
                      return (
                        <div key={j} className="rule-line">
                          <strong>{j ? "I" : "Jeśli"}</strong>
                          <F
                            label="Pole"
                            value={r.field}
                            options={[
                              "Język",
                              "Kraj",
                              "Firma",
                              "Blokada",
                              "Kontakt",
                            ]}
                            change={(field) =>
                              edit({
                                field: field as Rule["field"],
                                value: field === "Blokada" ? "Nie" : "",
                              })
                            }
                          />
                          <F
                            label="Warunek"
                            value={r.negate ? "Nie spełnia" : "Spełnia"}
                            options={["Spełnia", "Nie spełnia"]}
                            change={(v) =>
                              edit({ negate: v === "Nie spełnia" })
                            }
                          />
                          <F
                            label="Wartość"
                            value={r.value}
                            options={
                              r.field === "Blokada" ? ["Tak", "Nie"] : undefined
                            }
                            change={(value) => edit({ value })}
                          />
                          <button
                            aria-label={
                              "Usuń warunek " + (i + 1) + "." + (j + 1)
                            }
                            disabled={
                              rules.length === 1 && draft.rules.length === 1
                            }
                            onClick={() =>
                              section(
                                i,
                                rules.filter((_, k) => k !== j),
                              )
                            }
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                    <B
                      small
                      disabled={rules.length >= 8}
                      on={() =>
                        section(i, [...rules, ...blankAudience("").rules[0]])
                      }
                    >
                      Dodaj warunek
                    </B>
                  </div>
                </div>
              ))}
          {!draft.manual && (
            <B
              disabled={draft.rules.length >= 8}
              on={() =>
                update({ rules: [...draft.rules, ...blankAudience("").rules] })
              }
            >
              Dodaj grupę LUB
            </B>
          )}
          {!valid && (
            <Note>
              Podaj unikalną nazwę do 100 znaków i warunki do 160 znaków. Grupa
              może zawierać do 500 kontaktów.
            </Note>
          )}
          <div className="row">
            <B primary disabled={!valid} on={() => save(false)}>
              Zapisz segment
            </B>
            <B disabled={!matches.length || !valid} on={() => save(true)}>
              Użyj w kampanii
            </B>
            {index >= 0 && <B on={remove}>Usuń segment</B>}
          </div>
        </Box>
        <Box tone="tint" title={"Podgląd kontaktów (" + matches.length + ")"}>
          {matches.slice(0, 20).map((j) => (
            <Entry key={j} title={<Person i={j} />} sub={m.companies[j]}>
              {m.languages[j]}
            </Entry>
          ))}
          {!matches.length && <p>Brak dopasowań</p>}
          {matches.length > 20 && <p>Pierwsze 20 wyników</p>}
          <B
            disabled={!matches.length}
            on={() => {
              p({ selected: matches, groups: [true, false, false], query: "" });
              go(2);
            }}
          >
            Zaznacz w kontaktach
          </B>
        </Box>
      </div>
    </>
  );
}
