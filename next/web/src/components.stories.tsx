import { Note, Tag, Box, Row, Entry, Toggle } from "./ui";
import "./theme.css";
export default { title: "MailLido/States" };
function Examples({ dark = false }) {
  return (
    <div className={"app " + (dark ? "dark" : "")}>
      <main>
        <Box title="Połączenie">
          <Entry title="SMTP" sub="Wysyłanie">
            <Tag>Połączono</Tag>
          </Entry>
          <Entry title="IMAP" sub="Odbieranie">
            <Tag warn>Błąd</Tag>
          </Entry>
          <Note>Po zmianie ustawień sprawdź połączenie ponownie.</Note>
          <Row>
            <button disabled>Aktywuj</button>
            <button className="primary">Testuj połączenie</button>
          </Row>
        </Box>
        <Box title="Długa nazwa">
          <Entry
            title="Bardzo długi opis stanowiska dyrektora do spraw współpracy międzynarodowej i dystrybucji regionalnej"
            sub="Northline"
          >
            DE
          </Entry>
        </Box>
      </main>
    </div>
  );
}
export const Light = () => <Examples />;
export const Dark = () => <Examples dark />;
