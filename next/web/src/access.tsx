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
          <Link2Off />
        ) : id === 54 ? (
          <TriangleAlert />
        ) : id === 52 ? (
          <CheckCircle />
        ) : (
          <Ship />
        )}
        <p>
          {id === 24
            ? "Potwierdź, aby zrezygnować z wiadomości z tej listy."
            : id === 53
              ? "Otwórz link z najnowszej wiadomości."
              : id === 54
                ? "Usługa jest chwilowo niedostępna."
                : id === 52
                  ? "Nie musisz nic więcej robić."
                  : "Możesz zamknąć tę kartę."}
        </p>
        {(id === 24 || id === 54) && (
          <B
            primary
            on={() => {
              if (!m.edge && id === 24) {
                go(54);
                return;
              }
              const repeat = !!sessionStorage.getItem("opted");
              sessionStorage.setItem("opted", "1");
              p({
                edge: true,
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
      p({ demo, active: false });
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
                <F label="Kod jednorazowy" value={code} change={C} />
              </>
            ) : id === 57 ? (
              <Note>Zbyt wiele prób. Spróbuj ponownie za pięć minut.</Note>
            ) : (
              <>
                <small>Demo · użyj fikcyjnych danych</small>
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
          {id === 43 && <Link to={27}>Pomiń na razie</Link>}
        </Row>
      </article>
    </div>
  );
}
