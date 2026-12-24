import { languages } from "./navigation";
import { useState } from "react";
import {
  useApp,
  B,
  Row,
  Gap,
  Link,
  Heading,
  Box,
  Tag,
  Note,
  Entry,
  Side,
  Table,
  Avatar,
  Person,
  F,
  Field,
  Toggle,
  Tabs,
  SearchBox,
  Routes,
  csv,
  DetailList,
} from "./ui";
import {
  titles,
  initial,
  names,
  firms,
  roles,
  langs,
  times,
  subjects,
  tasks,
  email,
  toggle,
} from "./data";
import { ShieldCheck, Mail, Globe, Database, ArrowRight } from "lucide-react";
const links: Record<string, number> = {
  "Profil i preferencje": 27,
  Skrzynki: 16,
  Nadawcy: 18,
  "Zespół i dostęp": 19,
  "Usługi publiczne": 20,
  "Kopie i odtwarzanie": 21,
  "Certyfikaty TLS": 49,
  Aktualizacje: 50,
  "Dziennik zdarzeń": 29,
};
export function Settings() {
  const { m, id, p, ask, go, notify } = useApp(),
    [tab, T] = useState(0),
    [q, Q] = useState(""),
    [pass, W] = useState(""),
    [password, H] = useState(""),
    [verified, V] = useState(false),
    [details, S] = useState(false);
  const audit = [
    ...m.log,
    "Eksport kontaktów",
    "Edycja segmentu",
    "Logowanie",
    "Test SMTP",
    "Transfer kopii",
  ].filter(
    (l) =>
      l.toLowerCase().includes(q.toLowerCase()) &&
      (!tab || l.startsWith(["", "Eksport", "Test", "Logowanie"][tab])),
  );
  const save = () => notify("Zapisano w demo");
  const nav = (
    <div className="stack">
      {Object.entries(links).map(([s, k]) => (
        <button
          key={k}
          className={k === id ? "selected" : ""}
          onClick={() => go(k)}
        >
          {s}
        </button>
      ))}
    </div>
  );
  if (id === 16)
    return (
      <>
        <Heading
          actions={
            <B primary add to={17}>
              Dodaj skrzynkę
            </B>
          }
        >
          Skrzynki pocztowe
        </Heading>
        <div className="stats">
          <div>
            Skrzynki<strong>{m.demo ? 5 : Number(m.saved || m.active)}</strong>
          </div>
          <div>
            Synchronizacja IMAP
            <strong>
              {m.demo ? (m.imap ? "5/5" : "4/5") : m.active ? "1/1" : "—"}
            </strong>
          </div>
          <div>
            SMTP
            <strong>
              {m.demo ? (m.smtp ? "5/5" : "4/5") : m.active ? "1/1" : "—"}
            </strong>
          </div>
          <div>
            Uprawnienia<strong>{m.users.length} użytkowników</strong>
          </div>
        </div>
        <Table
          head="Skrzynka|Firma|SMTP|IMAP|Uprawnienia|Ostatni test|Akcje"
          rows={firms.slice(0, 5).flatMap((x, i) =>
            !m.demo && (i !== 4 || !(m.saved || m.active))
              ? []
              : [
                  [
                    <Link
                      on={() => {
                        T(i);
                        S(true);
                      }}
                    >
                      {i === 4 ? m.mail : email(i)}
                    </Link>,
                    x,
                    <Tag warn={i === 4 && !m.smtp}>
                      {i === 4 && !m.smtp ? "Sprawdź" : "OK"}
                    </Tag>,
                    <Tag warn={i === 4 && !m.imap}>
                      {i === 4 && !m.imap ? "Błąd" : "OK"}
                    </Tag>,
                    <Link to={19}>Dostęp</Link>,
                    times[i],
                    <B
                      small
                      on={() =>
                        i === 4
                          ? go(17)
                          : notify("Test demo · SMTP i IMAP poprawne")
                      }
                    >
                      Przetestuj
                    </B>,
                  ],
                ],
          )}
        />
        {details && (
          <Box
            tone="tint"
            title={tab === 4 ? m.mail : email(tab)}
            action={<B on={() => S(false)}>Zamknij</B>}
          >
            <Row>
              <Tag warn={tab === 4 && !m.smtp}>
                SMTP · {tab === 4 && !m.smtp ? "Sprawdź" : "OK"}
              </Tag>
              <Tag warn={tab === 4 && !m.imap}>
                IMAP · {tab === 4 && !m.imap ? "Błąd" : "OK"}
              </Tag>
              <B to={19}>Zarządzaj dostępem</B>
              {tab === 4 && <B to={17}>Edytuj połączenie</B>}
            </Row>
          </Box>
        )}
        {!m.imap && (m.demo || m.saved) && (
          <Note>
            Błąd synchronizacji IMAP · {m.mail}　{" "}
            <Link to={17}>Ponowny test</Link>
          </Note>
        )}
        <Routes
          links={{
            "Google Workspace": 35,
            "Microsoft 365": 36,
            "Profil nadawcy": 18,
          }}
        />
      </>
    );
  if (id === 17) {
    const change = (key: string, v: string, inbound: boolean) =>
      p({
        values: { ...m.values, [key]: v },
        ...(inbound ? { imap: false } : { smtp: false }),
        active: false,
      });
    return (
      <>
        <Link to={16}>← Wróć do ustawień</Link>
        <Heading>Dodaj skrzynkę pocztową</Heading>
        <Tabs
          items={["SMTP / IMAP", "Google Workspace", "Microsoft 365"]}
          value={0}
          on={(i) => i && go(i === 1 ? 35 : 36)}
        />
        <div className="two">
          {[false, true].map((im) => {
            const k = im ? "IMAP" : "SMTP",
              ok = im ? m.imap : m.smtp;
            return (
              <div key={k}>
                <Box
                  title={k + (im ? " (odbieranie)" : " (wysyłanie)")}
                  action={
                    <Tag warn={!ok}>
                      {ok ? "Połączenie udane" : "Wymaga testu"}
                    </Tag>
                  }
                >
                  {["Serwer", "Port", "Szyfrowanie", "Nazwa użytkownika"].map(
                    (l, i) => (
                      <F
                        key={l}
                        label={l + " " + k}
                        value={
                          m.values[k + l] ??
                          [
                            k.toLowerCase() + ".example",
                            im ? "993" : "587",
                            im ? "TLS" : "STARTTLS",
                            m.mail,
                          ][i]
                        }
                        options={i === 2 ? ["TLS", "STARTTLS"] : undefined}
                        change={(v) => change(k + l, v, im)}
                      />
                    ),
                  )}
                  <F
                    label={"Hasło " + k + " · tylko demo"}
                    type="password"
                    value={im ? pass : password}
                    change={(v) => {
                      im ? W(v) : H(v);
                      change(k + "dirty", "1", im);
                    }}
                  />
                  <B
                    on={() => {
                      const valid =
                        !!(m.values[k + "Serwer"] ?? "demo") &&
                        Number(m.values[k + "Port"] ?? 1) > 0 &&
                        (im
                          ? !!pass.trim()
                          : !m.values.SMTPdirty || !!password);
                      p(
                        im ? { imap: valid } : { smtp: valid },
                        k + (valid ? " · połączono" : " · sprawdź dane"),
                      );
                    }}
                  >
                    Testuj połączenie {k}
                  </B>
                  {!ok && (
                    <Note>
                      {im
                        ? "Błąd IMAP · wpisz niepuste hasło testowe i ponów test."
                        : "Po zmianie ustawień ponów test."}
                    </Note>
                  )}
                </Box>
              </div>
            );
          })}
        </div>
        <div className="footer">
          <B to={16}>Anuluj</B>
          <Gap />
          <B
            on={() => {
              p({ saved: true, active: false }, "Zapisano bez aktywacji");
              go(16);
            }}
          >
            Zapisz jako nieaktywną
          </B>
          <B
            disabled={!m.imap || !m.smtp}
            primary
            on={() => {
              p(
                {
                  active: true,
                  saved: true,
                  mail:
                    m.values.SMTPNazwa ||
                    m.values["SMTPNazwa użytkownika"] ||
                    m.mail,
                },
                "Aktywowano skrzynkę demo",
              );
              go(16);
            }}
          >
            Zapisz i aktywuj
          </B>
        </div>
      </>
    );
  }
  if (id === 18) {
    const lang = ["PL", "EN", "DE"][tab];
    return (
      <>
        <Heading
          actions={
            <B
              primary
              on={() => {
                p({ sender: true, approved: false }, "Profil zapisany");
                go(9);
              }}
            >
              Zapisz zmiany
            </B>
          }
        >
          Profil nadawcy
        </Heading>
        <div className="three">
          <div>
            <h2>Dane nadawcy</h2>
            {[
              "Nazwa nadawcy",
              "Adres e-mail",
              "Firma",
              "Stanowisko",
              "Telefon",
            ].map((x, i) => (
              <Field
                key={x}
                label={x}
                init={
                  [
                    "Anna Nowak",
                    m.mail,
                    "Northline",
                    roles[0],
                    "+48 000 000 001",
                  ][i]
                }
              />
            ))}
          </div>
          <div>
            <h2>Podpis e-mail</h2>
            <Tabs items={["PL", "EN", "DE"]} value={tab} on={T} />
            <F
              type="area"
              label="Stopka"
              value={m.signature[lang]}
              change={(x) =>
                p({ signature: { ...m.signature, [lang]: x }, approved: false })
              }
            />
            <Box title="S/MIME">
              <Toggle
                label="Podpisuj cyfrowo"
                value={m.signed}
                on={() => p({ signed: !m.signed })}
              />
              {m.signed && <Tag>Certyfikat demo · 297 dni</Tag>}
            </Box>
          </div>
          <Box tone="tint" title="Podgląd podpisu">
            <pre>{m.signature[lang] || m.signature.PL}</pre>
            {!m.signature[lang] && <Note>Dziedziczy PL</Note>}
          </Box>
        </div>
      </>
    );
  }
  if (id === 19)
    return (
      <>
        <Heading
          actions={
            <B
              primary
              add
              on={() =>
                ask("Zaproś użytkownika", { "E-mail": "" }, (r) =>
                  p(
                    { users: [...m.users, r["E-mail"]] },
                    "Zaproszenie demo utworzone",
                  ),
                )
              }
            >
              Zaproś użytkownika
            </B>
          }
        >
          Zespół i dostęp
        </Heading>
        <Tabs
          items={["Użytkownicy", "Zaproszenia", "Role"]}
          value={tab}
          on={T}
        />
        {tab === 0 ? (
          <Table
            head="Użytkownik|Kontakty|Kampanie|Rozmowy|Odczyt|Wysyłka|Administracja|Stan"
            rows={m.users.map((x, i) => [
              <Row>
                <Avatar i={i} />
                {x}
              </Row>,
              ...[
                "Kontakty",
                "Kampanie",
                "Rozmowy",
                "Odczyt",
                "Wysyłka",
                "Administracja",
              ].map((s, j) => {
                const k = x + s,
                  v = m.grants[k] ?? i + j < 7;
                return (
                  <input
                    type="checkbox"
                    aria-label={k}
                    checked={v}
                    onChange={() =>
                      p(
                        { grants: { ...m.grants, [k]: !v } },
                        "Zmieniono dostęp",
                      )
                    }
                  />
                );
              }),
              <Tag>{i < (m.demo ? 5 : 1) ? "Aktywny" : "Oczekuje"}</Tag>,
            ])}
          />
        ) : tab === 1 ? (
          m.users.slice(m.demo ? 5 : 1).map((x) => (
            <Entry key={x} title={x} sub={m.values["invite" + x] || "Oczekuje"}>
              <B
                on={() =>
                  p(
                    {
                      values: {
                        ...m.values,
                        ["invite" + x]: "Ponowiono · ważne 7 dni",
                      },
                    },
                    "Odnowiono zaproszenie",
                  )
                }
              >
                Ponów
              </B>
              <B
                on={() =>
                  p(
                    { users: m.users.filter((y) => y !== x) },
                    "Cofnięto zaproszenie",
                  )
                }
              >
                Cofnij
              </B>
            </Entry>
          ))
        ) : (
          <DetailList
            title="Role"
            lines={[
              "Właściciel|Zarządzanie organizacją",
              "Administrator|Konfiguracja",
              "Użytkownik|Praca zespołowa",
              "Obserwator|Odczyt",
            ]}
          />
        )}
        <Routes
          links={{
            "Przekaż własność organizacji": 47,
            "Podgląd zaproszenia": 42,
          }}
        />
      </>
    );
  if (id === 58)
    return (
      <>
        <Heading>Witaj w MailLido</Heading>
        <Side
          rail={
            <Box title="Stan konta" tone="tint">
              <Entry title="Skrzynka">
                {m.active ? "Połączona" : "Niepołączona"}
              </Entry>
              <Entry title="Kontakty">{m.contactNames.length}</Entry>
              <Entry title="Wysyłka">Wyłączona</Entry>
            </Box>
          }
        >
          <Box title="Pierwsze kroki">
            <Entry title="Połącz skrzynkę pocztową">
              <B to={17}>Połącz skrzynkę</B>
            </Entry>
            <Entry title="Uruchom odizolowane demo">
              <B
                on={() => {
                  if (!m.demo) {
                    sessionStorage.setItem(
                      "workspace-before-demo",
                      JSON.stringify(m),
                    );
                    sessionStorage.removeItem("opted");
                    p(initial);
                  }
                  go(1);
                }}
              >
                Włącz demo
              </B>
            </Entry>
            <Entry title="Dodaj pierwsze kontakty">
              <B to={4}>Importuj</B>
            </Entry>
            <Entry title="Utwórz pierwszą kampanię">
              <B to={5}>Kampanie</B>
            </Entry>
          </Box>
        </Side>
      </>
    );
  if (id === 34)
    return (
      <>
        <Heading>Stany interfejsu</Heading>
        <div className="board">
          {[
            "Brak wyników",
            "Tryb offline",
            "Konflikt zmian",
            "Błąd walidacji",
            "Błąd operacji",
            "Brak dostępu",
            "Nieaktualne dane",
            "Pusta baza",
            "Import częściowy",
            "Sesja wygasła",
          ].map((x, i) => (
            <div className="card" key={x}>
              <h2>{x}</h2>
              <p>
                {
                  [
                    "Zmień wyszukiwanie",
                    "Zachowano szkic",
                    "Wykryto nowszą wersję",
                    "Adres jest niepoprawny",
                    "Sprawdź połączenie",
                    "Poproś o uprawnienia",
                    "Odśwież widok",
                    "Pierwsze kroki",
                    "Popraw błędy",
                    "Zaloguj się",
                  ][i]
                }
              </p>
              <B to={[2, 38, 40, 17, 20, 19, 1, 58, 59, 56][i]}>Otwórz →</B>
            </div>
          ))}
        </div>
      </>
    );
  return (
    <>
      <Heading>
        {id === 47 ? "Przekaż własność organizacji" : titles[id - 1]}
      </Heading>
      <div className="settings">
        {id === 35 || id === 36 ? (
          <div className="stack">
            <h2>Wybierz dostawcę</h2>
            <B primary={id === 35} to={35}>
              Google Workspace
            </B>
            <B primary={id === 36} to={36}>
              Microsoft 365
            </B>
            <B to={17}>Inny dostawca (IMAP/SMTP)</B>
          </div>
        ) : (
          nav
        )}
        <div>
          {id === 27 && (
            <>
              <Box title="Profil i preferencje">
                <Row>
                  <Avatar big />
                  <h2>{m.account}</h2>
                </Row>
                <div className="formgrid">
                  <F
                    label="Imię i nazwisko"
                    value={m.account}
                    change={(account) => p({ account })}
                  />
                  <Field label="Adres e-mail" init="adam@maillido.example" />
                  <Field label="Stanowisko" init="Dyrektor ds. rozwoju" />
                  <Field
                    label="Format daty"
                    options={["21 sty 2025", "21.01.2025", "2025-01-21"]}
                  />
                  <Field
                    label="Format godziny"
                    options={["24-godzinny", "12-godzinny"]}
                  />
                  <Field
                    label="Początek tygodnia"
                    options={["Poniedziałek", "Niedziela"]}
                  />
                  <F
                    label="Język nawigacji"
                    value={m.navigation || "Polski"}
                    options={[...languages]}
                    change={(navigation) => p({ navigation })}
                  />
                  <F
                    label="Motyw"
                    value={m.theme}
                    change={(theme) => p({ theme })}
                    options={["Jasny", "Ciemny"]}
                  />
                  <Field
                    label="Strefa czasowa"
                    options={["Europe/Warsaw", "Europe/Berlin", "UTC"]}
                  />
                </div>
              </Box>
              <Entry
                title="Dwuetapowe logowanie (opcjonalne)"
                sub={m.mfa ? "Włączone" : "Wyłączone"}
              >
                <B on={() => (m.mfa ? p({ mfa: false }) : go(43))}>
                  {m.mfa ? "Wyłącz" : "Skonfiguruj"}
                </B>
              </Entry>
              <p />
              <B on={save} primary>
                Zapisz zmiany
              </B>
            </>
          )}
          {id === 20 && (
            <Side
              rail={
                <Box tone="tint" title="Ustawienia publiczne">
                  <Toggle
                    label="Dostępność usługi demo"
                    value={m.edge}
                    on={() =>
                      p({ edge: !m.edge, tracking: false, approved: false })
                    }
                  />
                  <Toggle
                    label="Śledzenie aktywności"
                    value={m.tracking}
                    on={() =>
                      m.edge && p({ tracking: !m.tracking, approved: false })
                    }
                  />
                  <Link to={49}>Certyfikat TLS →</Link>
                </Box>
              }
            >
              <Box title="Status dostępu">
                <div className="connection">
                  <div>
                    <Database />
                    <h3>Prywatny CRM</h3>
                    <small>Strefa operatora</small>
                  </div>
                  <strong>
                    Pobieranie zdarzeń
                    <br />← mTLS
                  </strong>
                  <div>
                    <Globe />
                    <h3>Usługa publiczna</h3>
                    <small>Identyfikatory bez danych CRM</small>
                  </div>
                </div>
                <Entry title="Baza publiczna">
                  {m.edge ? "Dostępna" : "Niedostępna"}
                </Entry>
                <Entry title="Punkt wejścia">
                  {m.edge ? "HTTP 200" : "Brak odpowiedzi"}
                </Entry>
                <Entry title="Pobieranie zdarzeń">mTLS</Entry>
                <Entry title="Rezygnacja">
                  <Tag warn={!m.edge}>
                    {m.edge ? "Działa" : "Brak połączenia"}
                  </Tag>
                </Entry>
                <B
                  on={() =>
                    notify(m.edge ? "Test demo OK" : "Usługa niedostępna")
                  }
                >
                  Uruchom test
                </B>
                <p />
                <Link to={24}>Podgląd rezygnacji</Link>
                {!m.edge && (
                  <Note>
                    Kampanie wstrzymane. Rozmowy prywatne pozostają dostępne.
                  </Note>
                )}
              </Box>
            </Side>
          )}
          {(id === 21 || id === 48) && (
            <>
              <Note ok>
                Odtwarzanie wyłącznie na serwerze. Panel prezentuje raporty.
              </Note>
              <Table
                head="Źródło|Data|Szyfrowanie|Wynik"
                rows={[
                  "Prywatna baza CRM",
                  "Publiczna baza identyfikatorów",
                ].map((x) => [
                  x,
                  "21 sty, 02:00",
                  "Tak",
                  <Link to={48}>Raport</Link>,
                ])}
              />
              {id === 21 ? (
                <>
                  <div className="formgrid">
                    <Field label="Godzina kopii" type="time" init="02:00" />
                    <Field
                      label="Częstotliwość"
                      options={["Codziennie", "Co tydzień"]}
                    />
                  </div>
                  <Field
                    label="Retencja"
                    options={["30 dni", "60 dni", "90 dni"]}
                  />
                  <B primary on={save}>
                    Zapisz harmonogram
                  </B>
                </>
              ) : (
                <>
                  <DetailList
                    title="Kontrola integralności"
                    lines={[
                      "Tylko losowe identyfikatory",
                      "Brak danych CRM",
                      "Izolowana sieć",
                      "Wysyłka wstrzymana",
                    ]}
                  />
                  <B
                    primary
                    on={() => p({ backup: true }, "Test demo zakończony")}
                  >
                    Zweryfikuj kopię
                  </B>
                  {m.backup && (
                    <Note ok>Weryfikacja demo zakończona pomyślnie</Note>
                  )}
                </>
              )}
            </>
          )}
          {id === 29 && (
            <>
              <Row>
                <SearchBox value={q} on={Q} />
                <Tabs
                  items={["Wszystkie", "Eksport", "Test", "Logowanie"]}
                  value={tab}
                  on={T}
                />
              </Row>
              <Table
                head="Czas|Aktor|Zdarzenie|Szczegóły"
                rows={audit.map((l) => [
                  "Dziś",
                  m.account,
                  l,
                  "Dane chronione",
                ])}
              />
              <B
                on={() =>
                  csv(
                    "dziennik",
                    audit.map((x) => ["Dziś", m.account, x, "Dane chronione"]),
                  )
                }
              >
                Eksportuj dziennik
              </B>
            </>
          )}
          {[35, 36].includes(id) && (
            <Side
              rail={
                <Box title="Zakresy dostępu" tone="tint">
                  <p>Odczyt i wysyłanie poczty</p>
                  <p>Identyfikacja konta</p>
                  {id === 35 ? (
                    <>
                      <Toggle
                        label="Synchronizacja kontaktów"
                        value={verified}
                        on={() => V(!verified)}
                      />
                      <Toggle
                        label="Dostęp do kalendarza"
                        value={details}
                        on={() => S(!details)}
                      />
                      <p>Możesz odmówić dodatkowych uprawnień.</p>
                    </>
                  ) : (
                    <>
                      <h3>Wpływ na kampanie</h3>
                      <Entry title={m.campaign || "Brak kampanii"}>
                        <Tag warn>Wstrzymanie</Tag>
                      </Entry>
                      <p>Przed wznowieniem wybierz innego nadawcę.</p>
                    </>
                  )}
                </Box>
              }
            >
              <Box title={id === 35 ? "Google Workspace" : "Microsoft 365"}>
                <p>
                  Symulacja dostawcy · bez przekierowania do prawdziwego konta.
                </p>
                <DetailList
                  title={id === 35 ? "Co zyskasz?" : "Co zostanie wyłączone?"}
                  lines={[
                    "Synchronizacja poczty|Odbieranie wiadomości",
                    "Wysyłanie|Konto nadawcy",
                    "Kontakty i kalendarz|Opcjonalne",
                  ]}
                />
                <p></p>
                {id === 36 && (
                  <Note>
                    Synchronizacja i wysyłka zostaną zatrzymane. Historia
                    zostanie zachowana.
                  </Note>
                )}
                <Row>
                  <B to={16}>Anuluj</B>
                  <B
                    primary
                    on={() =>
                      ask(
                        "Potwierdź zmianę",
                        {},
                        () => {
                          p(
                            {
                              provider: id === 35 ? "Google" : "",
                              approved: false,
                              sender: false,
                              values: {
                                ...m.values,
                                providerContacts: String(id === 35 && verified),
                                providerCalendar: String(id === 35 && details),
                              },
                              ...(id === 36
                                ? {
                                    pausedNames: [
                                      ...new Set([
                                        ...m.pausedNames,
                                        m.campaign,
                                      ]),
                                    ],
                                  }
                                : {}),
                              active: false,
                            },
                            "Zmieniono integrację demo",
                          );
                          go(16);
                        },
                        "Potwierdź",
                      )
                    }
                  >
                    {id === 35 ? "Połącz z Google" : "Odłącz konto"}
                  </B>
                </Row>
              </Box>
            </Side>
          )}
          {id === 47 && (
            <>
              <Row>
                <Avatar i={3} />
                <h2>{m.owner}</h2>
                <Tag>Obecny właściciel</Tag>
                <ArrowRight />
                <Avatar i={2} />
                <h2>Marta Lis</h2>
                <Tag>Nowy właściciel</Tag>
              </Row>
              <F
                label="Hasło testowe"
                type="password"
                value={pass}
                change={W}
              />
              <Toggle
                label="Potwierdzam przekazanie własności całej organizacji"
                value={verified}
                on={() => V(!verified)}
              />
              <B
                primary
                disabled={!verified || !pass}
                on={() => {
                  p({ owner: "Marta Lis" }, "Przekazano własność");
                  go(19);
                }}
              >
                Przekaż własność
              </B>
            </>
          )}
          {id === 49 && (
            <>
              <Tabs
                items={["HTTP-01", "DNS-01", "Własny"]}
                value={["HTTP-01", "DNS-01", "Własny"].indexOf(m.cert)}
                on={(i) => {
                  Q("");
                  W("");
                  p({ cert: ["HTTP-01", "DNS-01", "Własny"][i] });
                  V(false);
                }}
              />
              <Side
                rail={
                  <Box title="Obecny certyfikat" tone="tint">
                    <Entry title="Domena">preferences.example</Entry>
                    <Entry title="Ważność">84 dni</Entry>
                    <B
                      on={() => {
                        V(false);
                        Q("");
                        W("");
                        p(
                          { cert: "DNS-01" },
                          "Przywrócono poprzednią konfigurację demo",
                        );
                      }}
                    >
                      Przywróć poprzedni
                    </B>
                  </Box>
                }
              >
                <F
                  label="Domena"
                  value={m.values.domain ?? "preferences.example"}
                  change={(domain) => {
                    V(false);
                    p({ values: { ...m.values, domain } });
                  }}
                />
                {m.cert === "DNS-01" ? (
                  <>
                    <p>Cloudflare · testowy rekord TXT</p>
                    <F
                      label="Token demo · nie podawaj prawdziwego"
                      type="password"
                      value={pass}
                      change={(v) => {
                        W(v);
                        V(false);
                      }}
                    />
                  </>
                ) : m.cert === "Własny" ? (
                  <input
                    type="file"
                    aria-label="Certyfikat demo"
                    onChange={(e) => {
                      Q(e.target.files?.[0]?.name || "");
                      V(false);
                    }}
                  />
                ) : (
                  <Note>Wymagany port 80</Note>
                )}
                <p />
                <B
                  primary
                  disabled={
                    !(m.values.domain ?? "preferences.example").includes(".") ||
                    (m.cert === "DNS-01" && !pass.trim()) ||
                    (m.cert === "Własny" && !q)
                  }
                  on={() => V(true)}
                >
                  Sprawdź konfigurację
                </B>
                {verified && (
                  <Note ok>Symulacja zakończona · bez zmian DNS</Note>
                )}
              </Side>
            </>
          )}
          {id === 50 && (
            <>
              <Note>Weryfikacja podpisu wydania nie powiodła się</Note>
              <div className="two">
                <DetailList
                  title="Status aktualizacji"
                  lines={[
                    "Aktywna wersja|Poprzednie wydanie",
                    "Suma kontrolna|Zgodna",
                    "Podpis|Błąd",
                    "Przełączenie wersji|Zablokowane",
                  ]}
                />
                <DetailList
                  title="Etapy aktualizacji"
                  lines={[
                    "Pobranie wydania|Zakończono",
                    "Weryfikacja sumy kontrolnej|Zakończono",
                    "Weryfikacja podpisu|Niepowodzenie",
                    "Przygotowanie migracji|Nie rozpoczęto",
                    "Aktywacja|Nie rozpoczęto",
                  ]}
                />
              </div>
              <Row>
                <B
                  on={() =>
                    csv("aktualizacja", [
                      ["Etap", "Wynik"],
                      ["Suma kontrolna", "Zgodna"],
                      ["Podpis", "Błąd"],
                      ["Przełączenie", "Zablokowane"],
                    ])
                  }
                >
                  Pobierz raport
                </B>
                <B on={() => S(!details)}>Szczegóły błędu</B>
                <B
                  on={() =>
                    notify("Brak zaufanego podpisu. Aktualizacja zatrzymana.")
                  }
                >
                  Ponów weryfikację
                </B>
              </Row>
              {details && (
                <p>
                  Sprawdź zaufane klucze na serwerze. Brak podpisu dla tego
                  wydania.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
