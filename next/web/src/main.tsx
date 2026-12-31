import { navigation } from "./navigation";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, useLocation, useNavigate } from "react-router";
import { Bell, ChevronDown, Search, Grid2X2, X } from "lucide-react";
import { initial, Model, Patch, routes } from "./data";
import {
  Box,
  Context,
  Ask,
  B,
  Row,
  Gap,
  SearchBox,
  Link,
  Avatar,
  Heading,
} from "./ui";
import { CRM } from "./crm";
import { Campaigns } from "./campaign";
import { Mail } from "./mail";
import { Settings } from "./settings";
import { Access } from "./access";
import { Sales } from "./sales";
import logo from "../../../assets/brand/maillido-logo-dark.svg";
import "./theme.css";
const key = "maillido-r2-demo-5";
type Modal = {
  title: string;
  fields: Record<string, string>;
  ok: Parameters<Ask>[2];
  label?: string;
  description?: string;
};
function App() {
  const nav = useNavigate(),
    loc = useLocation(),
    id = routes.indexOf(loc.pathname.slice(1)) + 1 || 1;
  const [m, set] = useState<Model>(() => {
    const saved = JSON.parse(sessionStorage.getItem(key) || "null");
    if (!saved) return initial;
    const defaults = saved.demo
      ? initial
      : { ...initial, accounts: [], audiences: [], segment: "" };
    return { ...defaults, ...saved };
  });
  const { pages: titles, code } = navigation(m.navigation);
  const [modal, open] = useState<Modal | null>(null),
    [menu, show] = useState(""),
    [q, query] = useState(""),
    [msg, notify] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const ask: Ask = (title, fields, ok, label, description) =>
    open({ title, fields, ok, label, description });
  const p: Patch = (changes, message) => {
    set((old) => ({
      ...old,
      ...changes,
      ...(changes.person !== undefined
        ? {
            person: Number(
              old.values["merged:" + changes.person] ?? changes.person,
            ),
          }
        : {}),
      ...([
        "selected",
        "groups",
        "contactNames",
        "languages",
        "companies",
        "stopped",
        "blocks",
        "drafts",
        "signature",
        "topic",
        "sender",
        "days",
        "tracking",
        "start",
        "end",
        "limit",
        "edge",
        "campaign",
      ].some((k) => k in changes) ||
      (changes.values && [7, 8, 18].includes(id))
        ? { approved: false }
        : {}),
      ...(message ? { log: [message, ...old.log].slice(0, 40) } : {}),
    }));
    if (message) notify(message);
  };
  const go = (n: number) => {
    show("");
    open(null);
    nav("/" + routes[n - 1]);
  };
  // Persist the committed edit before the browser can navigate or reload.
  useLayoutEffect(() => {
    sessionStorage.setItem(key, JSON.stringify(m));
  }, [m]);
  useEffect(() => {
    if (msg) {
      let t = setTimeout(() => notify(""), 3300);
      return () => clearTimeout(t);
    }
  }, [msg]);
  useEffect(() => {
    document.title = titles[id - 1] + " · MailLido";
    window.scrollTo(0, 0);
    show("");
    open(null);
  }, [loc, titles]);
  useEffect(() => {
    if (modal || menu) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal, menu]);
  const signedOut = [
    22, 23, 24, 42, 43, 44, 51, 52, 53, 54, 55, 56, 57,
  ].includes(id);
  const areas = [
    [1, 32, 58, 60],
    [2, 3, 4, 28, 30, 31, 33, 40, 41, 59],
    [5, 6, 7, 8, 9, 10, 39, 46],
    [11, 12, 25, 26, 37, 38, 45],
    [13, 14],
    [15],
  ];
  const labels = areas.map((area) => titles[area[0] - 1]);
  const active = areas.findIndex((xs) => xs.includes(id));
  const gallery = () => {
    query("");
    show("Wszystkie ekrany");
  };
  const Screen = signedOut
    ? Access
    : [1, 2, 3, 4, 28, 30, 31, 33, 40, 41, 59].includes(id)
      ? CRM
      : [5, 6, 7, 8, 9, 10, 39, 46].includes(id)
        ? Campaigns
        : [11, 12, 25, 26, 37, 38, 45].includes(id)
          ? Mail
          : [13, 14, 15, 32, 60].includes(id)
            ? Sales
            : Settings;
  return (
    <Context.Provider value={{ id, m, p, go, ask, notify }}>
      <div
        className={
          id === 25 || (m.theme === "Ciemny" && !signedOut) ? "app dark" : "app"
        }
      >
        {!signedOut && id !== 26 && (
          <header>
            <button onClick={() => go(1)}>
              <img src={logo} alt="MailLido" />
            </button>
            <nav lang={code}>
              {areas.map((a, i) => (
                <button
                  key={i}
                  className={i === active ? "active" : ""}
                  onClick={() => go(a[0])}
                >
                  {labels[i]}
                </button>
              ))}
            </nav>
            <Gap />
            <button aria-label="Szukaj globalnie" onClick={gallery}>
              <Search />
            </button>
            <button
              aria-label="Powiadomienia"
              onClick={() => show("Powiadomienia")}
            >
              <Bell />
            </button>
            <button onClick={() => show("Konto")}>
              <Avatar i={3} />
              {m.account.split(" ")[0]}
              <ChevronDown />
            </button>
          </header>
        )}
        <main
          data-view={id}
          key={id === 59 ? 4 : id}
          className={signedOut ? "outside" : id === 26 ? "mobile" : ""}
        >
          {!m.demo &&
          ([10, 15, 26, 37, 45, 46].includes(id) ||
            (id === 14 && !m.deals.length) ||
            (!m.contactNames.length &&
              [3, 6, 7, 8, 9, 30, 40, 41].includes(id))) ? (
            <>
              <Heading>{titles[id - 1]}</Heading>
              <Box title="Brak danych">
                <p>Rozpocznij od kontaktów i konfiguracji skrzynki.</p>
                <Row>
                  <B to={2}>Kontakty</B>
                  <B to={58}>Pierwsze kroki</B>
                </Row>
              </Box>
            </>
          ) : (
            <Screen />
          )}
        </main>
        {!signedOut && (
          <button
            className="gallery"
            aria-label="Wszystkie ekrany"
            onClick={gallery}
          >
            <Grid2X2 /> {String(id).padStart(2, "0")}/60
          </button>
        )}
        <dialog
          ref={dialog}
          onCancel={() => {
            show("");
            open(null);
          }}
          aria-label={modal?.title || menu}
        >
          <Heading
            actions={
              <B
                on={() => {
                  open(null);
                  show("");
                }}
              >
                Zamknij <X />
              </B>
            }
          >
            {modal?.title || menu}
          </Heading>
          {modal ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                let data = Object.fromEntries(
                  new FormData(e.currentTarget),
                ) as Record<string, string>;
                open(null);
                modal.ok(data);
              }}
            >
              {modal.description && <p>{modal.description}</p>}
              {Object.entries(modal.fields).map(([l, v]) => (
                <label key={l} className="field">
                  {l}
                  <input name={l} required defaultValue={v} />
                </label>
              ))}
              <button className="primary" type="submit">
                {modal.label || "Zapisz"}
              </button>
            </form>
          ) : menu === "Konto" ? (
            <div className="stack">
              <B to={27}>Ustawienia</B>
              <B to={16}>Skrzynki pocztowe</B>
              <B to={19}>Zespół i dostęp</B>
              <B to={25}>Ciemna skrzynka</B>
              <B on={gallery}>Wszystkie ekrany</B>
              {m.demo ? (
                <B
                  on={() => {
                    show("");
                    ask(
                      "Zresetować dane demo?",
                      {},
                      () => {
                        sessionStorage.removeItem("opted");
                        set(initial);
                        go(1);
                      },
                      "Resetuj",
                    );
                  }}
                >
                  Resetuj demo
                </B>
              ) : (
                <B to={58}>Pierwsze kroki</B>
              )}
              {sessionStorage.getItem("workspace-before-demo") && (
                <B
                  on={() => {
                    set(
                      JSON.parse(
                        sessionStorage.getItem("workspace-before-demo")!,
                      ),
                    );
                    sessionStorage.removeItem("workspace-before-demo");
                    sessionStorage.removeItem("opted");
                    go(58);
                  }}
                >
                  Wróć do swojej przestrzeni
                </B>
              )}
              <B to={22}>Wyloguj</B>
            </div>
          ) : menu === "Powiadomienia" ? (
            <div className="stack">
              {m.accounts.map((account, i) =>
                account.imap.status === "failed" ? (
                  <B
                    key={i}
                    on={() => {
                      p({ editAccount: i });
                      go(17);
                    }}
                  >
                    Błąd połączenia IMAP · {account.email}
                  </B>
                ) : null,
              )}
              {m.inbox.some((x) => m.unread.includes(x)) && (
                <B
                  on={() => {
                    const thread = m.inbox.find((x) => m.unread.includes(x))!;
                    p({ thread, person: thread, folder: 0, openMessage: true });
                    go(11);
                  }}
                >
                  Nowe odpowiedzi
                </B>
              )}
              {m.demo && !m.values.result && (
                <B to={46}>Wynik SMTP wymaga sprawdzenia</B>
              )}
              {!m.accounts.some((a) => a.imap.status === "failed") &&
                !m.inbox.some((x) => m.unread.includes(x)) &&
                (!m.demo || m.values.result) && <p>Brak nowych powiadomień</p>}
            </div>
          ) : (
            menu && (
              <>
                <SearchBox value={q} on={query} />
                <div className="directory" lang={code}>
                  {titles.map((t, i) => {
                    const label =
                      String(i + 1).padStart(2, "0") +
                      " · " +
                      t +
                      " / " +
                      routes[i];
                    return (
                      label.toLowerCase().includes(q.toLowerCase()) && (
                        <Link key={i} to={i + 1}>
                          {label}
                        </Link>
                      )
                    );
                  })}
                  {q &&
                    m.contactNames.map(
                      (t, i) =>
                        !m.values["merged:" + i] &&
                        t.toLowerCase().includes(q.toLowerCase()) && (
                          <Link
                            key={t}
                            on={() => {
                              p({ person: i });
                              go(3);
                            }}
                          >
                            {t}
                          </Link>
                        ),
                    )}
                </div>
              </>
            )
          )}
        </dialog>
        {msg && (
          <div className="toast" role="status">
            {msg}
          </div>
        )}
      </div>
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
