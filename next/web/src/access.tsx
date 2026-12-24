import { localDate } from "./agenda";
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
import { Ship, CheckCircle, Link2Off, TriangleAlert } from "lucide-react";
import logo from "../../../assets/brand/maillido-logo-light.svg";
export function Access() {
  const { id, m, p, go, notify } = useApp(),
    [owner, O] = useState(""),
    [user, U] = useState(""),
    [password, P] = useState(""),
    [code, C] = useState(""),
    [demo, D] = useState(false),
    [error, E] = useState(""),
    [done, S] = useState(false),
    [reveal, R] = useState(false);
  if ([24, 51, 52, 53, 54].includes(id))
    return (
      <div className="public">
        <img alt="MailLido" src={logo} />
        <h1>{titles[id - 1]}</h1>
        {id === 53 ? (
          <Link2Off aria-hidden="true" />
        ) : id === 54 ? (
          <TriangleAlert aria-hidden="true" />
        ) : id === 52 ? (
          <CheckCircle />
        ) : (
          <svg
            viewBox="0 0 240 120"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinejoin="round"
          >
            <path d="M15 43 82 59 120 6 158 59 225 43 171 100 120 85 69 100Z M82 59 120 85 158 59 M120 6V85 M15 43 120 85 225 43 M4 109Q24 96 48 108T96 108T144 108T192 108T236 108" />
            {id === 51 && (
              <g>
                <circle cx="199" cy="29" r="25" fill="white" />
                <path d="m186 28 9 9 17-17" />
              </g>
            )}
          </svg>
        )}
        <p>
          {id === 24
            ? "Potwierdź, aby zrezygnować z wiadomości z tej listy."
            : id === 53
              ? "Otwórz link z najnowszej wiadomości. Jeśli nadal otrzymujesz pocztę, skontaktuj się z nadawcą."
              : id === 54
                ? "Usługa jest chwilowo niedostępna. Twoja decyzja nie została zapisana."
                : id === 52
                  ? "Nie musisz nic więcej robić."
                  : "Możesz zamknąć tę kartę."}
        </p>
        {id === 53 && (
          <section>
            <h2>Co możesz zrobić?</h2>
            <p>
              Sprawdź, czy adres linku został skopiowany w całości. Nie
              przesyłaj go innym osobom.
            </p>
          </section>
        )}
        {id === 54 && <h2>Co teraz?</h2>}
        {(id === 24 || id === 54) && (
          <B
            primary
            on={() => {
              if (!m.edge) {
                if (id === 54)
                  notify("Usługa nadal niedostępna. Spróbuj później.");
                else go(54);
                return;
              }
              const repeat = !!sessionStorage.getItem("opted");
              sessionStorage.setItem("opted", "1");
              p({
                optOuts: [...new Set([...m.optOuts, 0])],
                blocks: [...new Set([...m.blocks, 0])],
                approved: false,
              });
              go(repeat ? 52 : 51);
            }}
          >
            {id === 24 ? "Potwierdzam rezygnację" : "Spróbuj ponownie"}
          </B>
        )}
      </div>
    );
  const verify = [43, 55].includes(id);
  function submit() {
    if (id === 42) {
      p({ access: true });
      go(43);
      return;
    }
    if (verify) {
      if (code !== "123456")
        return E("Nieprawidłowy kod. W demo wpisz 123456.");
      p({ mfa: true }, "Weryfikacja demo zakończona");
      go(id === 43 ? 27 : 1);
      return;
    }
    if (id === 57) {
      go(44);
      return;
    }
    if (!user.includes("@")) return E("Wpisz poprawny adres e-mail.");
    if (id === 44) {
      S(true);
      return;
    }
    if (id === 23 && password.length < 12)
      return E("Hasło musi mieć co najmniej 12 znaków.");
    if (!password) return E("Wpisz hasło testowe.");
    if (id === 23) {
      if (!owner.trim()) return E("Podaj nazwę właściciela.");
      sessionStorage.removeItem("opted");
      sessionStorage.removeItem("workspace-before-demo");
      p({
        ...initial,
        account: owner.trim(),
        demo,
        active: false,
        ...(demo
          ? {}
          : {
              accounts: [],
              audiences: [],
              segment: "",
              mail: "",
              signed: false,
              signature: { PL: "", EN: "", DE: "" },
              contactNames: [],
              companies: [],
              languages: [],
              stars: [],
              later: [],
              unread: [],
              campaign: "",
              groups: [true, false, false],
              pausedNames: [],
              topic: "",
              drafts: { PL: "", EN: "", DE: "" },
              reply: "",
              plain: "",
              owner: owner.trim(),
              inbox: [],
              trash: [],
              selected: [],
              jobs: [],
              day: localDate(),
              deals: [],
              users: [owner.trim()],
              optOuts: [],
              blocks: [],
              affiliations: [],
              fieldNames: [],
              templates: initial.templates.filter((t) => t.folder === 2),
            }),
      });
      go(demo ? 1 : 58);
    } else go(m.mfa ? 55 : id === 56 ? 7 : 1);
  }
  return (
    <div className="auth">
      <div className="art" />
      <article>
        <img src={logo} alt="MailLido" />
        <Heading>{titles[id - 1]}</Heading>
        {done ? (
          <Note ok>
            Jeśli konto istnieje, otrzymasz instrukcję. W demo nie wysyłamy
            poczty.
          </Note>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            {id === 42 ? (
              <DetailList
                title="Zaproszenie do zespołu"
                lines={[
                  "Organizacja|Northline",
                  "Zespół|Marketing",
                  "Zaprasza|Marta Lis",
                ]}
              />
            ) : verify ? (
              <>
                <p>
                  Wpisz kod z aplikacji uwierzytelniającej. Kod demo: 123456
                </p>
                <label className="otp">
                  Kod jednorazowy
                  <span className="code-cells">
                    <span aria-hidden="true">
                      {Array.from({ length: 6 }, (_, i) => (
                        <b
                          key={i}
                          className={i === code.length ? "cursor" : ""}
                        >
                          {code[i]}
                        </b>
                      ))}
                    </span>
                    <input
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      maxLength={6}
                      value={code}
                      onChange={(e) => C(e.target.value.replace(/[^0-9]/g, ""))}
                    />
                  </span>
                </label>
              </>
            ) : id === 57 ? (
              <Note>Zbyt wiele prób. Spróbuj ponownie za pięć minut.</Note>
            ) : (
              <>
                {id === 56 && (
                  <p>
                    Ze względów bezpieczeństwa sesja wygasła. Zaloguj się
                    ponownie, aby wrócić do edycji.
                  </p>
                )}
                {id === 44 && (
                  <p>
                    Wpisz adres e-mail przypisany do konta. Wyślemy na niego
                    link do ustawienia nowego hasła.
                  </p>
                )}
                <small>Demo · użyj fikcyjnych danych</small>
                {id === 23 && (
                  <F label="Nazwa właściciela" value={owner} change={O} />
                )}
                <F label="E-mail" value={user} change={U} />
                {id !== 44 && (
                  <>
                    <F
                      label="Hasło"
                      type={reveal ? "text" : "password"}
                      value={password}
                      change={P}
                    />
                    <Toggle
                      label="Pokaż hasło"
                      value={reveal}
                      on={() => R(!reveal)}
                    />
                  </>
                )}
                {id === 23 && (
                  <Tabs
                    items={["Pusta baza", "Demo"]}
                    value={Number(demo)}
                    on={(v) => D(!!v)}
                  />
                )}
              </>
            )}
            {error && <Note>{error}</Note>}
            <button type="submit" className="primary">
              {(
                {
                  23: "Utwórz konto właściciela",
                  42: "Dołącz do zespołu",
                  43: "Włącz weryfikację",
                  44: "Wyślij link",
                  55: "Potwierdź logowanie",
                  57: "Odzyskaj dostęp",
                } as Record<number, string>
              )[id] || "Zaloguj się"}
            </button>
          </form>
        )}
        <Row>
          {id === 22 ? (
            <>
              <Link to={44}>Nie pamiętasz hasła?</Link>
              <Link to={23}>Pierwsze uruchomienie</Link>
            </>
          ) : (
            <Link to={22}>Wróć do logowania</Link>
          )}
          {id === 42 && (
            <Link
              on={() => {
                p({ access: false }, "Odrzucono zaproszenie");
                go(22);
              }}
            >
              Odrzuć zaproszenie
            </Link>
          )}
          {id === 55 && (
            <Link
              on={() => {
                C("");
                E("");
                notify("Nowy kod demo: 123456");
              }}
            >
              Wyślij ponownie
            </Link>
          )}
          {id === 43 && <Link to={27}>Pomiń na razie</Link>}
        </Row>
      </article>
    </div>
  );
}
