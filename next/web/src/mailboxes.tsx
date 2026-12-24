import { useState } from "react";
import {
  Mail,
  Download,
  CheckCircle,
  TriangleAlert,
  Settings,
  Eye,
  EyeOff,
  Info,
  Users,
  RefreshCw,
} from "lucide-react";
import {
  B,
  Heading,
  Box,
  Row,
  Tag,
  Note,
  Table,
  F,
  Gap,
  Link,
  useApp,
  Routes,
} from "./ui";
import { sample, type Protocol, type Account } from "./accounts";

function Status({ state }: { state: Account[Protocol]["status"] }) {
  return (
    <span className={"connection-state " + state}>
      {state === "passed" ? (
        <CheckCircle />
      ) : state === "failed" ? (
        <TriangleAlert />
      ) : (
        <Info />
      )}
      {state === "passed" ? "OK" : state === "failed" ? "Błąd" : "Brak testu"}
    </span>
  );
}
export function Mailboxes() {
  const { m, p, go } = useApp();
  const [selected, open] = useState(-1);
  function edit(index: number) {
    p({ editAccount: index });
    go(17);
  }
  const list = m.accounts;
  const current = list[selected];
  const failed = list.findIndex(
    (a) => a.smtp.status === "failed" || a.imap.status === "failed",
  );
  const score = (k: Protocol) =>
    list.length
      ? list.filter((a) => a[k].status === "passed").length +
        " / " +
        list.length
      : "—";
  return (
    <>
      <Heading
        actions={
          <B primary add on={() => edit(-1)}>
            Dodaj skrzynkę
          </B>
        }
      >
        Skrzynki pocztowe
      </Heading>
      <div className="stats">
        <div>
          <Mail /> Skrzynki<strong>{list.length}</strong>
        </div>
        <div>
          <RefreshCw /> Synchronizacja IMAP<strong>{score("imap")}</strong>
        </div>
        <div>
          <Mail /> SMTP<strong>{score("smtp")}</strong>
        </div>
        <div>
          <Users /> Uprawnienia<strong>{m.users.length} użytkowników</strong>
        </div>
      </div>
      {list.length ? (
        <Table
          head="Skrzynka|Firma|SMTP|IMAP|Stan|Uprawnienia|Ostatni test|Akcje"
          rows={list.map((a, i) => [
            <Link on={() => open(i)}>{a.email}</Link>,
            a.name,
            <Status state={a.smtp.status} />,
            <Status state={a.imap.status} />,
            a.active ? "Aktywna" : "Nieaktywna",
            <Link to={19}>Dostęp</Link>,
            a.smtp.checked === a.imap.checked
              ? a.smtp.checked || "—"
              : [a.smtp.checked || "—", a.imap.checked || "—"].join(" / "),
            <B small on={() => edit(i)}>
              Przetestuj
            </B>,
          ])}
        />
      ) : (
        <Note>Dodaj skrzynkę, a następnie sprawdź oba połączenia.</Note>
      )}
      {failed >= 0 && (
        <Note>
          Błąd połączenia · {list[failed].email}{" "}
          <Link on={() => edit(failed)}>Ponowny test</Link>
        </Note>
      )}
      {current && (
        <Box
          tone="tint"
          title={current.email}
          action={<B on={() => open(-1)}>Zamknij</B>}
        >
          <Row>
            SMTP · {current.smtp.host}:{current.smtp.port}{" "}
            <Status state={current.smtp.status} /> IMAP · {current.imap.host}:
            {current.imap.port} <Status state={current.imap.status} />
          </Row>
          <Row>
            <B to={19}>Zarządzaj dostępem</B>
            <B on={() => edit(selected)}>Edytuj połączenie</B>
          </Row>
        </Box>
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
}

export function ConnectionForm() {
  const { m, p, go } = useApp();
  const index = m.editAccount;
  const existing = m.accounts[index];
  const [form, set] = useState(
    () =>
      existing ??
      (m.demo
        ? sample("team@northline.example", "Northline", "error", "08:42")
        : sample("", "", "new")),
  );
  const [secrets, write] = useState({ smtp: "", imap: "" });
  const [visible, reveal] = useState({ smtp: false, imap: false });
  const [errors, reason] = useState({ smtp: "", imap: "" });
  const duplicate = m.accounts.some(
    (a, i) =>
      i !== index && a.email.toLowerCase() === form.email.trim().toLowerCase(),
  );
  const valid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) && !duplicate;
  const ready =
    valid && form.smtp.status === "passed" && form.imap.status === "passed";
  function change(k: Protocol, patch: Partial<Account[Protocol]>) {
    set({
      ...form,
      [k]: { ...form[k], ...patch, status: "pending", checked: "" },
    });
    reason({ ...errors, [k]: "" });
  }
  function test(k: Protocol) {
    const v = form[k];
    const problem = !/^[A-Za-z0-9][A-Za-z0-9.-]{0,252}$/.test(v.host)
      ? "Sprawdź nazwę serwera."
      : !/^\d+$/.test(v.port) || Number(v.port) < 1 || Number(v.port) > 65535
        ? "Port musi mieścić się w zakresie 1–65535."
        : !v.username.trim()
          ? "Podaj nazwę użytkownika."
          : !(secrets[k].trim() || v.credential)
            ? "Podaj hasło testowe i ponów próbę."
            : "";
    reason({ ...errors, [k]: problem });
    set({
      ...form,
      [k]: {
        ...v,
        status: problem ? "failed" : "passed",
        checked: new Date().toLocaleTimeString("pl", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    });
  }
  function save(active: boolean) {
    if (!valid || (active && !ready)) return;
    const account = {
      ...form,
      email: form.email.trim(),
      name: form.name || form.email.split("@")[1],
      active,
    };
    for (const k of ["smtp", "imap"] as const)
      account[k] = {
        ...form[k],
        credential: !!secrets[k].trim() || form[k].credential,
      };
    const accounts = existing
      ? m.accounts.map((a, i) => (i === index ? account : a))
      : [...m.accounts, account];
    p(
      {
        accounts,
        editAccount: -1,
        saved: true,
        active: accounts.some((a) => a.active),
        mail: active
          ? account.email
          : accounts.find((a) => a.active)?.email || "",
        sender: false,
        approved: false,
      },
      active ? "Aktywowano skrzynkę demo" : "Zapisano bez aktywacji",
    );
    go(16);
  }
  function cancel() {
    p({ editAccount: -1 });
    go(16);
  }
  return (
    <>
      <Link on={cancel}>← Wróć do ustawień</Link>
      <Heading>
        {existing ? "Edytuj skrzynkę pocztową" : "Dodaj skrzynkę pocztową"}
      </Heading>
      <p>
        Skonfiguruj wysyłanie i odbieranie wiadomości. W demo użyj fikcyjnych
        danych.
      </p>
      <div className="two connection-columns">
        {(["smtp", "imap"] as const).map((k) => {
          const smtp = k === "smtp",
            v = form[k],
            title = k.toUpperCase(),
            passed = v.status === "passed",
            failed = v.status === "failed";
          return (
            <Box
              key={k}
              title={
                <>
                  {smtp ? <Mail /> : <Download />} {title}{" "}
                  <small>{smtp ? "(wysyłanie)" : "(odbieranie)"}</small>
                </>
              }
              action={
                <span className={"connection-state " + v.status}>
                  {passed ? (
                    <CheckCircle />
                  ) : failed ? (
                    <TriangleAlert />
                  ) : (
                    <Info />
                  )}
                  {passed
                    ? "Połączenie udane"
                    : failed
                      ? "Błąd połączenia"
                      : "Wymaga testu"}
                </span>
              }
            >
              <F
                label={"Serwer " + title}
                value={v.host}
                change={(host) => change(k, { host })}
              />
              <F
                label={"Port " + title}
                value={v.port}
                change={(port) => change(k, { port })}
              />
              <F
                label={"Szyfrowanie " + title}
                options={["SSL/TLS", "STARTTLS"]}
                value={v.tls === "implicit" ? "SSL/TLS" : "STARTTLS"}
                change={(t) =>
                  change(k, { tls: t === "SSL/TLS" ? "implicit" : "starttls" })
                }
              />
              <F
                label={"Nazwa użytkownika " + title}
                value={v.username}
                change={(username) => change(k, { username })}
              />
              <div className="secret-entry">
                <F
                  label={"Hasło " + title}
                  type={visible[k] ? "text" : "password"}
                  placeholder={v.credential ? "••••••••••" : ""}
                  value={secrets[k]}
                  change={(x) => {
                    write({ ...secrets, [k]: x });
                    change(k, { credential: false });
                  }}
                />
                <button
                  aria-label={
                    (visible[k] ? "Ukryj" : "Pokaż") + " hasło " + title
                  }
                  aria-pressed={visible[k]}
                  onClick={() => reveal({ ...visible, [k]: !visible[k] })}
                >
                  {visible[k] ? <EyeOff /> : <Eye />}
                </button>
              </div>
              <div className="test-line">
                <B on={() => test(k)}>
                  <Settings /> Testuj połączenie {title}
                </B>
                <span role="status" className={v.status}>
                  {passed ? (
                    <CheckCircle />
                  ) : failed ? (
                    <TriangleAlert />
                  ) : (
                    <Info />
                  )}
                  {errors[k] ||
                    (passed
                      ? "Połączenie z serwerem " +
                        title +
                        " zakończone pomyślnie."
                      : failed
                        ? "Nie można nawiązać połączenia. Sprawdź hasło i ponów test."
                        : "Wykonaj test po zmianie ustawień.")}
                </span>
              </div>
            </Box>
          );
        })}
      </div>
      <div className="footer">
        <F
          label="Adres skrzynki"
          value={form.email}
          change={(email) => set({ ...form, email })}
        />
        {!valid && (
          <span className="failed">
            {duplicate ? "Adres jest już przypisany." : "Podaj poprawny adres."}
          </span>
        )}
        <Gap />
        <B on={cancel}>Anuluj</B>
        <B disabled={!valid} on={() => save(false)}>
          Zapisz jako nieaktywną
        </B>
        <B primary disabled={!ready} on={() => save(true)}>
          Zapisz i aktywuj
        </B>
      </div>
    </>
  );
}
