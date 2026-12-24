import secrets
from html import escape

from django.http import HttpResponse

COPY = {
    "pl": [
        "Zrezygnować z wiadomości?",
        "Potwierdzam rezygnację",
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
BOAT = '<svg class="boat" aria-hidden="true" viewBox="0 0 240 120" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"><path d="M15 43 82 59 120 6 158 59 225 43 171 100 120 85 69 100Z M82 59 120 85 158 59 M120 6V85 M15 43 120 85 225 43 M4 109Q24 96 48 108T96 108T144 108T192 108T236 108"/>'
CHECK = '<circle cx="199" cy="29" r="25" fill="#fdfcf9"/><path d="m186 28 9 9 17-17"/>'
CSS = """
body{margin:0;color:#101816;background:#fdfcf9;font:100% system-ui,sans-serif}
main{box-sizing:border-box;min-height:100vh;min-height:100dvh;display:grid;place-content:center;justify-items:center;gap:4vh;padding:5vw;text-align:center;overflow-wrap:anywhere}
strong{font-size:clamp(28px,4.7vw,86px);letter-spacing:-.05em;display:flex;align-items:center;gap:.18em}
strong svg{width:1.16em;height:1.16em}
h1{font-size:clamp(34px,5.9vw,110px);line-height:1.08;letter-spacing:-.06em;max-width:24ch;margin:0;font-weight:800}
.boat{width:min(65vw,60vh,570px);color:#006338}
button{color:white;background:#005328;border:0;border-radius:.32em;cursor:pointer;font:inherit;font-weight:650;font-size:clamp(18px,2.4vw,44px);padding:.6em 2em;max-width:100%}
button:focus-visible{outline:4px solid #006338;outline-offset:6px}
p{font-size:clamp(18px,2.4vw,42px);margin:0}
"""


def preference_page(locale, saved, already=False, invalid=False, unavailable=False):
    lang = locale if locale in COPY else "en"
    prompt, action, success, repeat, close = map(escape, COPY[lang])
    title = repeat if already else success if saved else prompt
    body = BOAT + (CHECK if saved else "") + "</svg>"
    if invalid or unavailable:
        bad, hint, temporary, retry = map(escape, ERRORS[lang])
        title = bad if invalid else temporary
        body = (
            f"<p>{hint}</p>" if invalid else f'<form method="get"><button>{retry}</button></form>'
        )

    elif saved:
        body += f"<p>{close}</p>"
    else:
        body += f'<form method="post"><button name="confirm" value="yes">{action}</button></form>'
    nonce = secrets.token_urlsafe(24)
    reply = HttpResponse(
        f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} · MailLido</title><style nonce="{nonce}">{CSS}</style></head><body><main><strong>{LOGO}MailLido</strong><h1>{title}</h1>{body}</main></body></html>',
        status=404 if invalid else 503 if unavailable else 200,
    )
    reply["Cache-Control"] = "no-store"
    reply["Referrer-Policy"] = "no-referrer"
    reply["X-Robots-Tag"] = "noindex, nofollow"
    reply["Content-Security-Policy"] = (
        f"default-src 'none'; style-src 'nonce-{nonce}'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
    )
    return reply
