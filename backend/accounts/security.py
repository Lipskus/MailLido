import hashlib
import secrets
import time
from datetime import timedelta

import pyotp
from cryptography.fernet import Fernet, MultiFernet
from django.conf import settings
from django.contrib.auth import logout
from django.contrib.auth.hashers import check_password, make_password
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied

from .models import AuditEvent, LoginSession, Membership, MFADevice, RecoveryCode


def cipher():
    return MultiFernet([Fernet(key) for key in settings.CORE_ENCRYPTION_KEYS])


def audit(user, action, target=""):
    AuditEvent.objects.create(actor=user, action=action, target_id=str(target))


def needs_mfa(user, membership):
    return MFADevice.objects.filter(user=user, confirmed=True).exists()


def mfa_verified(request):
    return bool(request.session.get("mfa_verified_at"))


class RecentAuthenticationRequired(PermissionDenied):
    default_code = "recent_authentication_required"


def require_recent(request):
    if time.time() - request.session.get("authenticated_at", 0) > 300:
        raise RecentAuthenticationRequired("Recent authentication required")


def require_pending(request):
    if not request.user.is_authenticated:
        raise PermissionDenied("Authentication required")
    membership = Membership.objects.filter(user=request.user, active=True).first()
    if membership is None:
        raise PermissionDenied("Workspace access denied")
    require_recent(request)
    return membership


def establish_session(request, user, membership):
    request.session["authenticated_at"] = time.time()
    request.session["security_version"] = membership.security_version
    request.session.pop("mfa_verified_at", None)
    request.session.save()
    LoginSession.objects.get_or_create(user=user, session_key=request.session.session_key)


@transaction.atomic
def verify_mfa(user, token, recovery=False):
    device = MFADevice.objects.select_for_update().filter(user=user).first()
    if device is None or (recovery and not device.confirmed):
        return False, []
    now = timezone.now()
    if device.locked_until and device.locked_until > now:
        return False, []
    accepted = False
    if recovery:
        for code in RecoveryCode.objects.select_for_update().filter(user=user):
            if check_password(token, code.digest):
                code.delete()
                accepted = True
                break
    else:
        totp = pyotp.TOTP(cipher().decrypt(device.secret_ciphertext.encode()).decode())
        # Verification is delegated to PyOTP. Persist the accepted time step under a row lock.
        for offset in (-1, 0, 1):
            timestamp = now + timedelta(seconds=offset * totp.interval)
            timecode = totp.timecode(timestamp)
            if timecode > device.last_timecode and totp.verify(token, for_time=timestamp):
                device.last_timecode = timecode
                accepted = True
                break
    if not accepted:
        device.failed_attempts += 1
        device.locked_until = now + timedelta(seconds=min(300, 2 ** min(device.failed_attempts, 8)))
        device.save(update_fields=["failed_attempts", "locked_until"])
        return False, []
    codes = []
    if not device.confirmed:
        codes = [secrets.token_urlsafe(18) for _ in range(8)]
        RecoveryCode.objects.filter(user=user).delete()
        RecoveryCode.objects.bulk_create(
            [RecoveryCode(user=user, digest=make_password(code)) for code in codes]
        )
        device.confirmed = True
    device.failed_attempts = 0
    device.locked_until = None
    device.save()
    audit(user, "mfa.verified" if not codes else "mfa.enrolled")
    return True, codes


def token_digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


class SessionBoundaryMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.user.is_authenticated:
            record = LoginSession.objects.filter(session_key=request.session.session_key).first()
            membership = Membership.objects.filter(user=request.user, active=True).first()
            mismatch = (
                membership
                and request.session.get("security_version", membership.security_version)
                != membership.security_version
            )
            if (record and record.revoked) or membership is None or mismatch:
                logout(request)
        response = self.get_response(request)
        if request.path.startswith("/api/"):
            response["Cache-Control"] = "no-store"
        return response
