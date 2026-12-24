import { titles } from "./data";
export const languages = ["Polski", "English", "Deutsch", "Русский"] as const;
const catalog = {
  Polski: titles,
  English:
    "Today|Contacts|Anna Nowak|Import contacts|Campaigns|Audience|Campaign editor|Schedule|Campaign review|Delivery|Conversations|Trash|Sales|Northline proposal|Reports|Mailboxes|Add mailbox|Sender profile|Team and access|Public services|Backup and restore|Sign in|First run|Unsubscribe?|Conversations · dark mode|Mobile reply|General settings|Exclusions|Audit log|Companies|Groups and segments|Calendar|Custom fields|Interface states|Connect account|Disconnect Microsoft account|DACH partnership|New message|Message templates|Merge contacts|Company affiliations|Team invitation|Two-step verification|Recover access|Quarantined attachment|Unknown SMTP result|Transfer ownership|Verify backup|Replace TLS certificate|Updates|Unsubscribed|Already unsubscribed|Invalid link|Decision not saved|Verify sign-in|Session expired|Sign-in paused|Welcome to MailLido|Partial import|New task".split(
      "|",
    ),
  Deutsch:
    "Heute|Kontakte|Anna Nowak|Kontakte importieren|Kampagnen|Zielgruppe|Kampagneneditor|Zeitplan|Kampagne prüfen|Zustellung|Unterhaltungen|Papierkorb|Vertrieb|Angebot für Northline|Berichte|Postfächer|Postfach hinzufügen|Absenderprofil|Team und Zugriff|Öffentliche Dienste|Sicherung und Wiederherstellung|Anmelden|Erster Start|Abmelden?|Unterhaltungen · Dunkelmodus|Mobile Antwort|Allgemeine Einstellungen|Ausschlüsse|Ereignisprotokoll|Unternehmen|Gruppen und Segmente|Kalender|Benutzerdefinierte Felder|Oberflächenzustände|Konto verbinden|Microsoft-Konto trennen|Partnerschaft in der DACH-Region|Neue Nachricht|Nachrichtenvorlagen|Kontakte zusammenführen|Unternehmenszuordnungen|Teameinladung|Zweistufige Verifizierung|Zugriff wiederherstellen|Anhang in Quarantäne|SMTP-Ergebnis unbekannt|Inhaberschaft übertragen|Sicherung überprüfen|TLS-Zertifikat ersetzen|Aktualisierungen|Abmeldung gespeichert|Bereits abgemeldet|Ungültiger Link|Entscheidung nicht gespeichert|Anmeldung bestätigen|Sitzung abgelaufen|Anmeldung ausgesetzt|Willkommen bei MailLido|Teilimport|Neue Aufgabe".split(
      "|",
    ),
  Русский:
    "Сегодня|Контакты|Anna Nowak|Импорт контактов|Кампании|Аудитория|Редактор кампании|Расписание|Проверка кампании|Доставка|Переписка|Корзина|Продажи|Предложение для Northline|Отчёты|Почтовые ящики|Добавить ящик|Профиль отправителя|Команда и доступ|Публичные сервисы|Резервное копирование и восстановление|Войти|Первый запуск|Отписаться?|Переписка · тёмная тема|Мобильный ответ|Общие настройки|Исключения|Журнал событий|Компании|Группы и сегменты|Календарь|Настраиваемые поля|Состояния интерфейса|Подключить аккаунт|Отключить аккаунт Microsoft|Сотрудничество в регионе DACH|Новое письмо|Шаблоны писем|Объединить контакты|Связи с компаниями|Приглашение в команду|Двухэтапная проверка|Восстановить доступ|Вложение на карантине|Неизвестный результат SMTP|Передать права владельца|Проверка резервной копии|Заменить сертификат TLS|Обновления|Отписка сохранена|Вы уже отписались|Недействительная ссылка|Решение не сохранено|Подтвердите вход|Сеанс истёк|Вход приостановлен|Добро пожаловать в MailLido|Частичный импорт|Новая задача".split(
      "|",
    ),
};
export function navigation(language: string) {
  const key = languages.find((l) => l === language) ?? "Polski";
  return {
    pages: catalog[key],
    code: ["pl", "en", "de", "ru"][languages.indexOf(key)],
  };
}
