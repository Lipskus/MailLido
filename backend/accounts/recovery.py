"""Password recovery on the private CRM only, using Django's single-use reset token."""

import json
import secrets
from hashlib import sha256
from urllib.parse import urlsplit

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.mail import EmailMessage, get_connection
from django.core.validators import validate_email
from django.db import transaction
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_POST

from .models import LoginSession, Membership
from .security import audit
from .tasks import recovery_mail


def read(request):
    if request.user.is_authenticated or len(request.body) > 16384:
        return {}
    try:
        data = json.loads(request.body)
        if isinstance(data, dict) and all(
            isinstance(v, str) and "\x00" not in v for v in data.values()
        ):
            return data
    except ValueError:
        pass
    return {}


def limit(request, subject):
    for value, maximum in [("ip:" + request.META.get("REMOTE_ADDR", ""), 30), (subject, 5)]:
        key = "recovery:" + sha256(value.encode()).hexdigest()
        cache.add(key, 0, timeout=900)
        if cache.incr(key) > maximum:
            return True
    return False


def configured():
    origin = urlsplit(settings.RESET_ORIGIN)
    return bool(
        origin.scheme == "https"
        and origin.hostname
        and not (origin.username or origin.path or origin.query or origin.fragment)
        and settings.RESET_FROM
        and settings.RESET_SMTP_HOST
    )


@require_POST
@csrf_protect
def request_link(request):
    email = read(request).get("email", "").strip()
    try:
        validate_email(email)
    except ValidationError:
        return JsonResponse({}, status=400)
    if not configured():
        return JsonResponse({"status": "operator"})
    # Queue the same work irrespective of membership. Keep the address out of task arguments.
    if not limit(request, "mail:" + email.casefold()):
        ticket = "reset-mail:" + secrets.token_urlsafe(32)
        cache.set(ticket, email, timeout=300)
        recovery_mail.delay(ticket)
    return JsonResponse({"status": "requested"}, status=202)


def deliver(ticket):
    address = cache.get(ticket)
    if not address or not configured():
        return
    cache.delete(ticket)
    users = list(get_user_model().objects.filter(email__iexact=address)[:2])
    if len(users) != 1:
        return
    user = users[0]
    if (
        not user.is_active
        or not user.has_usable_password()
        or not Membership.objects.filter(user=user, active=True).exists()
    ):
        return
    token = default_token_generator.make_token(user)
    link = f"{settings.RESET_ORIGIN}/crm/#reset/{user.pk}/{token}"
    connection = get_connection(
        "django.core.mail.backends.smtp.EmailBackend",
        host=settings.RESET_SMTP_HOST,
        port=587,
        use_tls=True,
        timeout=15,
        username=settings.RESET_SMTP_USER,
        password=settings.RESET_SMTP_PASSWORD,
    )
    message = EmailMessage(
        "MailLido · Zmiana hasła",
        f"Ustaw nowe hasło w ciągu 30 minut.\n{link}\nJeśli nie prosisz o zmianę, zignoruj wiadomość.",
        settings.RESET_FROM,
        [user.email],
        connection=connection,
    )
    try:
        message.send()
    except OSError:
        raise RuntimeError("Recovery mail unavailable") from None


@require_POST
@csrf_protect
def confirm(request):
    data = read(request)
    uid = data.get("uid", "")
    password = data.get("password", "")
    if (
        not uid.isascii()
        or not uid.isdecimal()
        or not 0 < int(uid[:11]) <= 2147483647
        or len(uid) > 10
    ):
        return JsonResponse({}, status=400)
    if limit(request, "confirm:" + str(int(uid))):
        return JsonResponse({}, status=429)
    with transaction.atomic():
        member = Membership.objects.select_for_update().filter(user_id=uid, active=True).first()
        user = get_user_model().objects.select_for_update().filter(pk=uid, is_active=True).first()
        if (
            not member
            or not user
            or not default_token_generator.check_token(user, data.get("token", ""))
        ):
            return JsonResponse({}, status=400)
        try:
            validate_password(password, user)
        except ValidationError:
            return JsonResponse({}, status=422)
        if (
            not 12 <= len(password) <= 1024
            or password != data.get("repeat")
            or user.check_password(password)
        ):
            return JsonResponse({}, status=422)
        user.set_password(password)
        user.save(update_fields=["password"])
        member.security_version += 1
        member.save(update_fields=["security_version"])
        LoginSession.objects.filter(user=user).update(revoked=True)
        audit(user, "password.reset", member.pk)
    return JsonResponse({"status": "changed"})
