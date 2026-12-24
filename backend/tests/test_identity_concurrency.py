from concurrent.futures import ThreadPoolExecutor

import pyotp
import pytest
from django.contrib.auth import get_user_model
from django.db import close_old_connections, connection

from accounts.models import MFADevice
from accounts.security import cipher, verify_mfa


@pytest.mark.django_db(transaction=True)
def test_only_one_concurrent_request_consumes_totp():
    if connection.vendor != "postgresql":
        pytest.skip("Row-lock concurrency is verified against PostgreSQL in GitHub CI")
    user = get_user_model().objects.create_user(username="concurrent-mfa")
    secret = pyotp.random_base32()
    MFADevice.objects.create(
        user=user, secret_ciphertext=cipher().encrypt(secret.encode()).decode(), confirmed=True
    )
    token = pyotp.TOTP(secret).now()

    def verify():
        close_old_connections()
        try:
            return verify_mfa(get_user_model().objects.get(pk=user.pk), token)[0]
        finally:
            close_old_connections()

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(lambda _: verify(), range(2)))
    assert sorted(results) == [False, True]
