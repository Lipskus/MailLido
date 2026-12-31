import secrets
from html import escape

from django.http import HttpResponse

COPY = {
    "pl": [
        "Czy chcesz zrezygnować z kolejnych wiadomości?",
        "Potwierdź rezygnację",
        "Rezygnacja zapisana",
        "Rezygnacja jest już aktywna",
        "Możesz zamknąć tę kartę.",
    ],
    "en": [
        "Unsubscribe from messages?",
        "Confirm unsubscribe",
        "Your preference has been saved.",
        "You’re already unsubscribed",
        "You can close this tab.",
    ],
    "de": [
        "Keine Nachrichten mehr erhalten?",
        "Abmeldung bestätigen",
        "Abmeldung gespeichert",
        "Sie sind bereits abgemeldet",
        "Sie können diesen Tab schließen.",
    ],
    "ru": [
        "Отписаться от рассылки?",
        "Подтвердить отписку",
        "Вы отписались от рассылки",
        "Вы уже отписались",
        "Эту вкладку можно закрыть.",
    ],
    "tr": [
        "E-posta listesinden ayrılmak istiyor musunuz?",
        "Aboneliği iptal et",
        "Aboneliğiniz iptal edildi",
        "Aboneliğiniz zaten iptal edilmiş",
        "Bu sekmeyi kapatabilirsiniz.",
    ],
    "lt": [
        "Atsisakyti laiškų?",
        "Patvirtinti atsisakymą",
        "Prenumerata atšaukta",
        "Prenumerata jau atšaukta",
        "Galite uždaryti šį skirtuką.",
    ],
    "lv": [
        "Atteikties no vēstulēm?",
        "Apstiprināt atteikšanos",
        "Atteikšanās saglabāta",
        "Jūs jau esat atteicies no vēstulēm",
        "Varat aizvērt šo cilni.",
    ],
    "it": [
        "Annullare l’iscrizione?",
        "Conferma la cancellazione",
        "Iscrizione annullata",
        "L’iscrizione è già stata annullata",
        "Puoi chiudere questa scheda.",
    ],
    "fr": [
        "Se désabonner des messages ?",
        "Confirmer le désabonnement",
        "Désabonnement enregistré",
        "Désabonnement déjà enregistré",
        "Vous pouvez fermer cet onglet.",
    ],
    "es": [
        "¿Cancelar la suscripción?",
        "Confirmar la baja",
        "Suscripción cancelada",
        "La suscripción ya se canceló",
        "Puedes cerrar esta pestaña.",
    ],
    "uk": [
        "Відписатися від розсилки?",
        "Підтвердити відписку",
        "Ви відписалися від розсилки",
        "Ви вже відписалися",
        "Можете закрити цю вкладку.",
    ],
    "nl": [
        "Afmelden voor berichten?",
        "Afmelding bevestigen",
        "Afmelding opgeslagen",
        "U bent al afgemeld",
        "U kunt dit tabblad sluiten.",
    ],
    "cs": [
        "Odhlásit odběr zpráv?",
        "Potvrdit odhlášení",
        "Odběr byl odhlášen",
        "Odběr je již odhlášen",
        "Tuto kartu můžete zavřít.",
    ],
    "sk": [
        "Odhlásiť odber správ?",
        "Potvrdiť odhlásenie",
        "Odber bol odhlásený",
        "Odber je už odhlásený",
        "Túto kartu môžete zavrieť.",
    ],
    "pt": [
        "Cancelar a subscrição?",
        "Confirmar cancelamento",
        "Subscrição cancelada",
        "A subscrição já foi cancelada",
        "Pode fechar este separador.",
    ],
}

ERRORS = {
    "pl": (
        "Nieprawidłowy link",
        "Otwórz link z najnowszej wiadomości.",
        "Nie udało się potwierdzić decyzji",
        "Spróbuj ponownie",
    ),
    "en": (
        "Link unavailable",
        "Use the link in your most recent message.",
        "Could not confirm your choice",
        "Try again",
    ),
    "de": (
        "Link ungültig",
        "Öffnen Sie den Link in der neuesten Nachricht.",
        "Bestätigung fehlgeschlagen",
        "Erneut versuchen",
    ),
    "ru": (
        "Ссылка недоступна",
        "Откройте ссылку из последнего письма.",
        "Не удалось подтвердить выбор",
        "Повторить",
    ),
    "tr": (
        "Bağlantı geçersiz",
        "Son mesajınızdaki bağlantıyı açın.",
        "Seçiminiz doğrulanamadı",
        "Tekrar deneyin",
    ),
    "lt": (
        "Nuoroda negalioja",
        "Atidarykite nuorodą naujausiame laiške.",
        "Nepavyko patvirtinti pasirinkimo",
        "Bandyti dar kartą",
    ),
    "lv": (
        "Saite nav derīga",
        "Atveriet saiti jaunākajā vēstulē.",
        "Izvēli neizdevās apstiprināt",
        "Mēģināt vēlreiz",
    ),
    "it": (
        "Link non valido",
        "Apri il link nel messaggio più recente.",
        "Conferma non riuscita",
        "Riprova",
    ),
    "fr": (
        "Lien indisponible",
        "Ouvrez le lien du dernier message reçu.",
        "Confirmation impossible",
        "Réessayer",
    ),
    "es": (
        "Enlace no disponible",
        "Abre el enlace del último mensaje.",
        "No se pudo confirmar tu elección",
        "Reintentar",
    ),
    "uk": (
        "Посилання недоступне",
        "Відкрийте посилання з останнього листа.",
        "Не вдалося підтвердити вибір",
        "Повторити",
    ),
    "nl": (
        "Ongeldige link",
        "Open de link in het nieuwste bericht.",
        "Bevestiging mislukt",
        "Opnieuw proberen",
    ),
    "cs": (
        "Neplatný odkaz",
        "Otevřete odkaz z nejnovější zprávy.",
        "Volbu nelze potvrdit",
        "Zkusit znovu",
    ),
    "sk": (
        "Neplatný odkaz",
        "Otvorte odkaz z najnovšej správy.",
        "Voľbu sa nepodarilo potvrdiť",
        "Skúsiť znova",
    ),
    "pt": (
        "Link indisponível",
        "Abra o link da mensagem mais recente.",
        "Não foi possível confirmar a escolha",
        "Tentar novamente",
    ),
}

LOGO = '<svg aria-hidden="true" viewBox="0 0 128 128"><path fill="#159978" d="M8 26Q8 7 24 13L64 37L104 13Q120 7 120 26V38L64 70L8 38Z M8 47L65 79Q78 84 58 89Q38 95 30 110H21Q8 110 8 97Z M120 47L77 72Q98 82 72 94Q59 101 70 110H107Q120 110 120 97Z"/></svg>'
LANGUAGES = {
    "pl": ("Polski", "Anuluj", "Nie wprowadzono zmian"),
    "de": ("Deutsch", "Abbrechen", "Keine Änderungen vorgenommen"),
    "en": ("English", "Cancel", "No changes made"),
    "ru": ("Русский", "Отмена", "Изменений нет"),
    "tr": ("Türkçe", "Vazgeç", "Değişiklik yapılmadı"),
    "lt": ("Lietuvių", "Atšaukti", "Pakeitimų nėra"),
    "lv": ("Latviešu", "Atcelt", "Izmaiņas nav veiktas"),
    "it": ("Italiano", "Annulla", "Nessuna modifica"),
    "fr": ("Français", "Annuler", "Aucune modification"),
    "es": ("Español", "Cancelar", "No se han realizado cambios"),
    "uk": ("Українська", "Скасувати", "Змін немає"),
    "nl": ("Nederlands", "Annuleren", "Geen wijzigingen"),
    "cs": ("Čeština", "Zrušit", "Žádné změny"),
    "sk": ("Slovenčina", "Zrušiť", "Žiadne zmeny"),
    "pt": ("Português", "Voltar", "Sem alterações"),
}
CSS = """
*{box-sizing:border-box}
body{margin:0;color:#101827;background:#fff;font:100% system-ui,sans-serif}
main{min-height:100vh;min-height:100dvh;display:grid;place-content:center;justify-items:center;gap:4vw;padding:6rem 5vw;text-align:center;overflow-wrap:anywhere}
header{position:absolute;inset:1.3vw 2.4vw auto;display:flex;align-items:center;justify-content:space-between}
strong{font-size:clamp(20px,3vw,52px);letter-spacing:-.05em;display:flex;align-items:center;gap:.18em}
strong svg{width:1.16em;height:1.16em}
h1{font-size:clamp(28px,3.95vw,68px);line-height:1.13;letter-spacing:-.045em;max-width:23ch;margin:0;font-weight:750;text-wrap:balance}
form{display:flex;align-items:center;justify-content:center;gap:1em;flex-wrap:wrap}
button,.cancel,summary{border:1px solid #c6ced7;border-radius:.32em;cursor:pointer;font:inherit;font-weight:650;font-size:clamp(17px,1.95vw,33px);padding:.64em 1.53em;max-width:100%;text-decoration:none}
button{color:white;background:#007957;border-color:#007957}
a{color:inherit}
details{position:relative;text-align:left;background:white}
summary{font-size:clamp(15px,1.42vw,24px);font-weight:400;padding:.55em 1em}
nav{position:absolute;top:100%;right:0;background:white;max-height:70vh;overflow:auto;box-shadow:0 .2em .8em #10182730}
nav a{display:block;padding:.65em 1em}
nav a:hover{background:#e5f7f0}
:focus-visible{outline:3px solid #006338;outline-offset:3px}
p{font-size:clamp(18px,2vw,38px);margin:0}
@media(max-width:600px){header{inset:1em 4vw auto}main{gap:2em}form{flex-direction:column}}
"""


def preference_page(
    locale, saved, already=False, invalid=False, unavailable=False, cancelled=False
):
    lang = locale if locale in COPY else "en"
    prompt, action, success, repeat, close = map(escape, COPY[lang])
    name, cancel, unchanged = map(escape, LANGUAGES[lang])
    title = repeat if already else success if saved else prompt
    menu = ""
    if invalid or unavailable:
        bad, hint, temporary, retry = map(escape, ERRORS[lang])
        title = bad if invalid else temporary
        body = (
            f"<p>{hint}</p>" if invalid else f'<form method="get"><button>{retry}</button></form>'
        )
    elif saved:
        body = f"<p>{close}</p>"
    elif cancelled:
        title = unchanged
        body = f"<p>{close}</p>"
    else:
        choices = "".join(
            f'<a lang="{code}" href="?lang={code}">{escape(labels[0])}</a>'
            for code, labels in LANGUAGES.items()
        )
        menu = f"<details><summary>{name}</summary><nav>{choices}</nav></details>"
        body = (
            f'<form method="post"><button name="confirm" value="yes">{action}</button>'
            f'<a class="cancel" href="?lang={lang}&amp;cancel=1">{cancel}</a></form>'
        )
    nonce = secrets.token_urlsafe(24)
    reply = HttpResponse(
        f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} · MailLido</title><style nonce="{nonce}">{CSS}</style></head><body><header><strong>{LOGO}MailLido</strong>{menu}</header><main><h1>{title}</h1>{body}</main></body></html>',
        status=404 if invalid else 503 if unavailable else 200,
    )
    reply["Cache-Control"] = "no-store"
    reply["Referrer-Policy"] = "no-referrer"
    reply["X-Robots-Tag"] = "noindex, nofollow"
    reply["Content-Security-Policy"] = (
        f"default-src 'none'; style-src 'nonce-{nonce}'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
    )
    return reply
