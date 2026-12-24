import importlib.util

import pytest
from django.conf import settings


def test_no_crm_or_auth_packages():
    assert settings.INSTALLED_APPS == ["preferences"]
    assert importlib.util.find_spec("accounts") is None
    assert (
        "CORE_DB_PASSWORD" not in __import__("recipient.settings", fromlist=["__file__"]).__dict__
    )


@pytest.mark.parametrize(
    "path", ["/admin/", "/api/v1/session/", "/api/v1/workspace/", "/unsubscribe/fake/"]
)
def test_private_routes_and_unimplemented_opt_out_are_not_available(client, path):
    assert client.get(path).status_code == 404


@pytest.mark.django_db
def test_health(client):
    assert client.get("/health/live/").json() == {"status": "ok", "service": "public"}
    assert client.get("/health/ready/").status_code == 200
