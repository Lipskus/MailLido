import io
from unittest.mock import patch

import pytest
from django.core.management import call_command

from campaigns.models import DeliveryControl
from campaigns.services import deliver

pytestmark = pytest.mark.django_db


def test_production_switch_and_persistent_pause_never_submit(settings):
    settings.CORE_SENDING_ENABLED = False
    with patch("campaigns.services.submit") as transport:
        assert deliver("00000000-0000-4000-8000-000000000001", transport=transport) == "paused"
        transport.assert_not_called()
    settings.CORE_SENDING_ENABLED = True
    call_command("pause_delivery", stdout=io.StringIO())
    assert DeliveryControl.objects.get(pk=1).paused
    with patch("campaigns.services.submit") as transport:
        assert deliver("00000000-0000-4000-8000-000000000001", transport=transport) == "paused"
        transport.assert_not_called()
