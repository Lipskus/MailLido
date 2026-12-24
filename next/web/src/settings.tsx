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
            Skrzynki<strong>5</strong>
          </div>
          <div>
            Synchronizacja IMAP<strong>{m.imap ? 5 : 4}/5</strong>
          </div>
          <div>
            SMTP<strong>{m.smtp ? 5 : 4}/5</strong>
          </div>
        </div>
        <Table
          head="Skrzynka|Firma|SMTP|IMAP|Uprawnienia|Ostatni test|Akcje"
          rows={firms.slice(0, 5).map((x, i) => [
            i === 4 ? m.mail : email(i),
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
                i === 4 ? go(17) : notify("Test demo · SMTP i IMAP poprawne")
              }
            >
              Przetestuj
            </B>,
          ])}
        />
        {!m.imap && (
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
              x,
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
              <Tag>{i < 5 ? "Aktywny" : "Oczekuje"}</Tag>,
            ])}
          />
        ) : tab === 1 ? (
          m.users.slice(5).map((x) => (
            <Entry key={x} title={x}>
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
              <Entry title="Kontakty">
                {m.demo ? m.contactNames.length : m.imported}
              </Entry>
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
                  p({ demo: true });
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
        {nav}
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
                <Row>
                  <Database /> Prywatny CRM <ArrowRight /> <Globe /> Usługa
                  publiczna
                </Row>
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
              <SearchBox value={q} on={Q} />
              <Table
                head="Czas|Aktor|Zdarzenie|Szczegóły"
                rows={[
                  ...m.log,
                  "Eksport kontaktów",
                  "Edycja segmentu",
                  "Logowanie",
                  "Test SMTP",
                  "Transfer kopii",
                ]
                  .filter((l) => l.toLowerCase().includes(q.toLowerCase()))
                  .map((l) => ["Dziś", m.account, l, "Dane chronione"])}
              />
              <B
                on={() =>
                  csv(
                    "dziennik",
                    m.log.map((x) => [x]),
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
                </Box>
              }
            >
              <Box title={id === 35 ? "Google Workspace" : "Microsoft 365"}>
                <p>
                  Symulacja dostawcy · bez przekierowania do prawdziwego konta.
                </p>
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
                <h2>{m.owner}</h2>
                <ArrowRight />
                <h2>Marta Lis</h2>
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
                      on={() =>
                        p(
                          { cert: "DNS-01" },
                          "Przywrócono poprzednią konfigurację demo",
                        )
                      }
                    >
                      Przywróć poprzedni
                    </B>
                  </Box>
                }
              >
                <Field label="Domena" init="preferences.example" />
                {m.cert === "DNS-01" ? (
                  <>
                    <p>Cloudflare · testowy rekord TXT</p>
                    <F
                      label="Token demo · nie podawaj prawdziwego"
                      type="password"
                      value={pass}
                      change={W}
                    />
                  </>
                ) : m.cert === "Własny" ? (
                  <input type="file" aria-label="Certyfikat demo" />
                ) : (
                  <Note>Wymagany port 80</Note>
                )}
                <p />
                <B primary on={() => V(true)}>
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
              <DetailList
                title="Status aktualizacji"
                lines={[
                  "Aktywna wersja|Poprzednie wydanie",
                  "Suma kontrolna|Zgodna",
                  "Podpis|Błąd",
                  "Przełączenie wersji|Zablokowane",
                ]}
              />
              <Row>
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
