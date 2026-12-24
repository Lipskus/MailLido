import { Reminders } from "./reminders";
import SetupChecklist from "./setup-checklist";
import DeliverySettings from "./operations";
import { RecipientService } from "./recipient-service";
import { lazy, Suspense } from "react";
const Storage = lazy(() => import("./storage"));
const Certificates = lazy(() => import("./certificates"));
const Reports = lazy(() => import("./reports"));
const Sales = lazy(() => import("./sales"));
const Today = lazy(() => import("./sales").then((m) => ({ default: m.Today })));
const Campaigns = lazy(() => import("./campaigns"));
const Conversations = lazy(() => import("./conversations"));
const Contacts = lazy(() =>
  import("./contacts").then((m) => ({ default: m.Contacts })),
);
const Mailboxes = lazy(() =>
  import("./mailboxes").then((m) => ({ default: m.Mailboxes })),
);
import i18n, { t } from "./i18n";
import { useTranslation } from "react-i18next";
import { StrictMode, useEffect, useRef, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  CalendarDays,
  Users,
  Send,
  MessagesSquare,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Settings,
  Moon,
  Sun,
  LogOut,
  ArrowRight,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import {
  api,
  ApiError,
  sessionSchema,
  type Session,
  type PendingSession,
} from "./api";
import "./styles.css";
import { Team, AcceptInvitation } from "./team";
import { MFA, SecuritySettings } from "./security";

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 0 } },
});
const modules = [
  {
    id: "today",
    name: "Dzisiaj",
    icon: CalendarDays,
    description: "Twoje zadania, odpowiedzi i sprawy wymagające uwagi.",
  },
  {
    id: "contacts",
    name: "Kontakty",
    icon: Users,
    description: "Kontakty, firmy i grupy odbiorców w jednym miejscu.",
  },
  {
    id: "campaigns",
    name: "Kampanie",
    icon: Send,
    description:
      "Korespondencja zaplanowana z uwzględnieniem języka i preferencji odbiorców.",
  },
  {
    id: "conversations",
    name: "Rozmowy",
    icon: MessagesSquare,
    description: "Wspólna przestrzeń do obsługi wiadomości.",
  },
  {
    id: "sales",
    name: "Sprzedaż",
    icon: BriefcaseBusiness,
    description: "Szanse sprzedażowe i kolejne działania zespołu.",
  },
  {
    id: "reports",
    name: "Raporty",
    icon: ChartNoAxesCombined,
    description: "Wyniki komunikacji i sprzedaży oparte na zdarzeniach.",
  },
  {
    id: "mailboxes",
    name: "Skrzynki",
    icon: Send,
    description: "Połączenia SMTP i IMAP oraz dostęp zespołu.",
  },
  {
    id: "settings",
    name: "Ustawienia",
    icon: Settings,
    description: "Zarządzaj swoją przestrzenią MailLido.",
  },
];
function Brand() {
  return (
    <span className="brand">
      <img src="/brand.svg" alt="" width="30" height="30" />
      MailLido
    </span>
  );
}
function Login({ onLogin }: { onLogin: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      await api("/auth/login/", "POST", {
        username: data.get("username"),
        password: data.get("password"),
      });
      onLogin();
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 429
          ? t("Zbyt wiele prób. Spróbuj ponownie za kilka minut.")
          : t("Nie udało się zalogować. Sprawdź dane i połączenie."),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login">
      <div className="login-card">
        <Brand />
        <h1>{t("Witaj w MailLido")}</h1>
        <p>{t("Zaloguj się do przestrzeni swojego zespołu.")}</p>
        <form onSubmit={submit}>
          <label>
            {t("Nazwa użytkownika")}
            <input name="username" autoComplete="username" required autoFocus />
          </label>
          <label>
            {t("Hasło")}
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="primary" disabled={busy}>
            {busy ? t("Logowanie…") : t("Zaloguj się")}
            <ArrowRight size={18} />
          </button>
        </form>
        <p className="login-note">
          <ShieldCheck size={16} />
          {t("Prywatna przestrzeń zespołu")}
        </p>
      </div>
    </main>
  );
}
function Workspace({ session }: { session: Session }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(session.workspace);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => setName(session.workspace), [session.workspace]);
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      await api("/workspace/", "PATCH", { name });
      await queryClient.invalidateQueries({ queryKey: ["session"] });
      setStatus(t("Zapisano nazwę przestrzeni."));
    } catch {
      setStatus(t("Nie udało się zapisać. Sprawdź połączenie i uprawnienia."));
    } finally {
      setBusy(false);
    }
  }
  const canEdit = ["owner", "admin"].includes(session.role);
  return (
    <section className="panel">
      <h2>{t("Przestrzeń zespołu")}</h2>
      <p>{t("Nazwa widoczna dla członków zespołu.")}</p>
      <form onSubmit={save} className="workspace-form">
        <label>
          {t("Nazwa przestrzeni")}
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={160}
            required
            readOnly={!canEdit}
          />
        </label>
        {canEdit && (
          <button className="primary" disabled={busy}>
            {busy ? t("Zapisywanie…") : t("Zapisz zmiany")}
          </button>
        )}
        {!canEdit && (
          <p>{t("Zmiany może wprowadzić właściciel lub administrator.")}</p>
        )}
        <p role="status">{status}</p>
      </form>
    </section>
  );
}
function Shell({
  session,
  onLogout,
}: {
  session: Session;
  onLogout: () => Promise<void>;
}) {
  const [route, setRoute] = useState(
    location.hash.slice(1).split("?")[0] || "today",
  );
  const [menu, setMenu] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement | null>(null);
  const navigation = useRef<HTMLElement | null>(null);
  const [dark, setDark] = useState(
    localStorage.getItem("maillido-theme") === "dark",
  );
  const [error, setError] = useState("");
  useEffect(() => {
    const update = () => {
      setRoute(location.hash.slice(1).split("?")[0] || "today");
      setMenu(false);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("maillido-theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && menu) {
        setMenu(false);
        menuTrigger.current?.focus();
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [menu]);
  useEffect(() => {
    if (menu)
      navigation.current
        ?.querySelector<HTMLAnchorElement>('[aria-current="page"]')
        ?.focus();
  }, [menu]);
  const current = modules.find((m) => m.id === route) || modules[0];
  const Icon = current.icon;
  return (
    <div className="app">
      <a
        href="#main"
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        {t("Przejdź do treści")}
      </a>
      <aside className={menu ? "sidebar open" : "sidebar"}>
        <Brand />
        <p className="workspace-label">{session.workspace}</p>
        <nav
          id="primary-navigation"
          ref={navigation}
          aria-label={t("Nawigacja główna")}
        >
          {modules.map(({ id, name, icon: ItemIcon }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => {
                if (menu) {
                  setMenu(false);
                  document.getElementById("main")?.focus();
                }
              }}
              aria-current={current.id === id ? "page" : undefined}
              className={id === "settings" ? "settings-link" : ""}
            >
              <ItemIcon size={19} />
              {t(name)}
            </a>
          ))}
        </nav>
        <div className="profile">
          <span className="avatar">
            {session.username.slice(0, 1).toUpperCase()}
          </span>
          <div>
            <strong>{session.username}</strong>
            <small>
              {
                (
                  {
                    owner: t("Właściciel"),
                    admin: t("Administrator"),
                    member: t("Członek"),
                    viewer: t("Obserwator"),
                  } as Record<string, string>
                )[session.role]
              }
            </small>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <button
            className="mobile-toggle icon-button"
            aria-label={menu ? t("Zamknij menu") : t("Otwórz menu")}
            aria-expanded={menu}
            aria-controls="primary-navigation"
            onClick={(event) => {
              menuTrigger.current = event.currentTarget;
              setMenu(!menu);
            }}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <span className="breadcrumb">
            {t("Przestrzeń zespołu")} <span>/</span>{" "}
            <strong>{t(current.name)}</strong>
          </span>
          <div className="header-actions">
            <Reminders />
            <select
              aria-label={t("Język interfejsu")}
              value={i18n.language}
              onChange={(e) => {
                localStorage.setItem("maillido-language", e.target.value);
                void i18n.changeLanguage(e.target.value);
              }}
            >
              <option value="pl">PL</option>
              <option value="en">EN</option>
            </select>
            <button
              className="icon-button"
              aria-label={
                dark ? t("Włącz jasny motyw") : t("Włącz ciemny motyw")
              }
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button
              className="text-button logout-button"
              aria-label={t("Wyloguj")}
              onClick={async () => {
                try {
                  await onLogout();
                } catch {
                  setError(
                    t("Wylogowanie nie powiodło się. Spróbuj ponownie."),
                  );
                }
              }}
            >
              <LogOut size={17} />
              <span>{t("Wyloguj")}</span>
            </button>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <p className="eyebrow">{t("MAIL LIDO / TWOJA PRZESTRZEŃ")}</p>
              <h1>{t(current.name)}</h1>
              <p>{t(current.description)}</p>
            </div>
            <span className="stage">{t("Wersja rozwojowa")}</span>
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {current.id === "reports" ? (
            <Suspense fallback={<p role="status">{t("Ładowanie…")}</p>}>
              <Reports canExport={session.can_export} />
            </Suspense>
          ) : current.id === "sales" || current.id === "today" ? (
            <Suspense fallback={<p role="status">{t("Ładowanie…")}</p>}>
              {current.id === "sales" ? (
                <Sales role={session.role} />
              ) : (
                <Today role={session.role} />
              )}
            </Suspense>
          ) : current.id === "conversations" ? (
            <Suspense fallback={<p role="status">{t("Ładowanie rozmów…")}</p>}>
              <Conversations role={session.role} />
            </Suspense>
          ) : current.id === "campaigns" ? (
            <Suspense
              fallback={<p role="status">{t("Ładowanie kampanii…")}</p>}
            >
              <Campaigns role={session.role} />
            </Suspense>
          ) : current.id === "contacts" ? (
            <Suspense fallback={<p role="status">{t("Ładowanie…")}</p>}>
              <Contacts role={session.role} canExport={session.can_export} />
            </Suspense>
          ) : current.id === "mailboxes" ? (
            <Suspense fallback={<p role="status">{t("Ładowanie…")}</p>}>
              <Mailboxes role={session.role} />
            </Suspense>
          ) : current.id === "settings" ? (
            <>
              <Workspace session={session} />
              <SecuritySettings enrolled={session.mfa_enrolled} />
              {["owner", "admin"].includes(session.role) && (
                <>
                  <SetupChecklist />
                  <Team role={session.role} />
                  <RecipientService />
                  <Suspense fallback={<p role="status">{t("Ładowanie…")}</p>}>
                    <Certificates />
                  </Suspense>
                  <DeliverySettings role={session.role} />
                  <Suspense fallback={<p role="status">{t("Ładowanie…")}</p>}>
                    <Storage role={session.role} />
                  </Suspense>
                </>
              )}
            </>
          ) : (
            <section className="panel module-state">
              <span className="module-icon">
                <Icon size={28} />
              </span>
              <div>
                <h2>
                  {current.id === "today"
                    ? t("Zaczynamy od Twojej przestrzeni")
                    : t("Ten moduł jest w przygotowaniu")}
                </h2>
                <p>
                  {current.id === "today"
                    ? t(
                        "Ustaw nazwę zespołu. Kolejnym krokiem będzie podłączenie skrzynek i kontaktów.",
                      )
                    : t(
                        "Funkcje tego widoku pojawią się w kolejnych etapach. Nie ma tu jeszcze danych ani aktywnych operacji.",
                      )}
                </p>
                <a className="primary inline" href="#settings">
                  {t("Ustawienia przestrzeni")}
                  <ArrowRight size={17} />
                </a>
              </div>
            </section>
          )}
          <div className="foundation-note">
            <ShieldCheck size={18} />
            <span>{t("Pracujesz w prywatnej części MailLido.")}</span>
          </div>
        </main>
        <nav className="bottom-nav" aria-label={t("Nawigacja mobilna")}>
          {modules
            .filter((m) =>
              ["today", "contacts", "conversations"].includes(m.id),
            )
            .map(({ id, name, icon: NavIcon }) => (
              <a
                href={`#${id}`}
                key={id}
                aria-current={current.id === id ? "page" : undefined}
              >
                <NavIcon size={20} />
                {t(name)}
              </a>
            ))}
          <button
            aria-expanded={menu}
            aria-controls="primary-navigation"
            onClick={(event) => {
              menuTrigger.current = event.currentTarget;
              setMenu(!menu);
            }}
          >
            <Menu size={20} />
            {t("Więcej")}
          </button>
        </nav>
      </div>
    </div>
  );
}
function App() {
  useTranslation();
  const [accessRevision, setAccessRevision] = useState(0);
  const queryClient = useQueryClient();
  const session = useQuery({
    queryKey: ["session"],
    refetchOnWindowFocus: false,
    queryFn: async () =>
      sessionSchema.parse(await api<Session | PendingSession>("/session/")),
  });
  useEffect(() => {
    const refresh = () => {
      queryClient.clear();
      setAccessRevision((value) => value + 1);
      void session.refetch();
    };
    window.addEventListener("maillido:permissions-changed", refresh);
    return () =>
      window.removeEventListener("maillido:permissions-changed", refresh);
  }, [queryClient, session.refetch]);
  async function signOut() {
    await api("/auth/logout/", "POST");
    queryClient.clear();
    await session.refetch();
  }
  if (location.hash.startsWith("#invite/"))
    return (
      <AcceptInvitation
        token={location.hash.slice(8)}
        onDone={() => void session.refetch()}
      />
    );
  if (session.isPending)
    return (
      <main className="loading" role="status">
        {t("Ładowanie przestrzeni…")}
      </main>
    );
  if (session.error) {
    const denied =
      session.error instanceof ApiError &&
      [401, 403].includes(session.error.status);
    if (denied)
      return (
        <Login
          onLogin={() => {
            queryClient.clear();
            void session.refetch();
          }}
        />
      );
    return (
      <main className="loading">
        <h1>{t("Brak połączenia")}</h1>
        <p>{t("Nie można pobrać przestrzeni zespołu.")}</p>
        <button className="primary" onClick={() => session.refetch()}>
          {t("Spróbuj ponownie")}
        </button>
      </main>
    );
  }
  if (session.data?.mfa_required)
    return (
      <MFA
        enrolled={session.data.mfa_enrolled}
        onDone={() => void session.refetch()}
        onLogout={signOut}
      />
    );
  return (
    <Shell
      key={accessRevision}
      session={session.data as Session}
      onLogout={signOut}
    />
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
