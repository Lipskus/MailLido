import pytest
from django.contrib.auth import get_user_model
from django.test import Client

from accounts.models import Membership, MFADevice, Organization

url = "/api/v1/account/theme/"


@pytest.mark.django_db
def test_theme_belongs_to_authenticated_user():
    org = Organization.objects.create(name="Workspace")
    client = Client(enforce_csrf_checks=True)
    assert client.get(url).status_code == 403
    a, b = [get_user_model().objects.create_user(username=n) for n in ("one", "two")]
    for user in (a, b):
        Membership.objects.create(user=user, organization=org)
    client.force_login(a)
    assert client.get(url).json() == {"theme": "system"}
    assert client.put(url, {"theme": "dark"}, content_type="application/json").status_code == 403
    token = client.get("/api/v1/auth/csrf/").json()["csrfToken"]

    def save(data):
        return client.put(url, data, content_type="application/json", HTTP_X_CSRFTOKEN=token)

    for value in ("light", "system", "dark", "dark"):
        assert save({"theme": value}).json() == {"theme": value}
    for data in ({"theme": "light", "user": b.pk}, {"theme": "blue"}, {"theme": []}, {}):
        assert save(data).status_code == 400
    second = Client()
    second.force_login(b)
    assert second.get(url).json() == {"theme": "system"}
    second.logout()
    second.force_login(a)
    assert second.get(url).json() == {"theme": "dark"}
    MFADevice.objects.create(user=a, confirmed=True, secret_ciphertext="unused")
    assert client.get(url).status_code == 403
    assert save({"theme": "light"}).status_code == 403
