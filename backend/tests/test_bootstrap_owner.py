import getpass
import io
from unittest.mock import patch

import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.management.base import CommandError
from django.db import DatabaseError

from accounts.models import Membership, Organization

pytestmark = pytest.mark.django_db
PASSWORD = "Fixture-only-Harbor-7!"
PROMPT = "accounts.management.commands.bootstrap_owner.getpass.getpass"


def bootstrap():
    out, err = io.StringIO(), io.StringIO()
    call_command("bootstrap_owner", username="owner", workspace="Workspace", stdout=out, stderr=err)
    return out.getvalue(), err.getvalue()


def test_password_requirements_and_retry_create_exactly_one_owner():
    with patch(PROMPT, side_effect=["short", "short", PASSWORD, PASSWORD]):
        out, err = bootstrap()
    user = get_user_model().objects.get(username="owner")
    assert user.check_password(PASSWORD)
    assert Membership.objects.get(user=user).role == "owner"
    assert Organization.objects.count() == 1
    assert "12" in out and "Try again" in err
    assert PASSWORD not in out + err and "Traceback" not in out + err


def test_mismatch_can_be_corrected_without_restarting_command():
    with patch(PROMPT, side_effect=[PASSWORD, "different", PASSWORD, PASSWORD]):
        _, err = bootstrap()
    assert "Passwords do not match" in err
    assert Membership.objects.count() == 1


@pytest.mark.parametrize("failure", [EOFError(), KeyboardInterrupt(), getpass.GetPassWarning()])
def test_cancel_or_missing_terminal_rolls_back_all_creation(failure):
    with patch(PROMPT, side_effect=failure), pytest.raises(CommandError):
        bootstrap()
    assert not get_user_model().objects.exists()
    assert not Membership.objects.exists()
    assert not Organization.objects.exists()


def test_exhausted_retries_are_bounded_and_leave_no_partial_owner():
    with patch(PROMPT, return_value="short") as prompt:
        with pytest.raises(CommandError, match="after 3 attempts"):
            bootstrap()
    assert prompt.call_count == 6
    assert not get_user_model().objects.exists()
    assert not Organization.objects.exists()


def test_existing_username_gives_command_error_before_password_prompt():
    get_user_model().objects.create_user(username="owner")
    with patch(PROMPT) as prompt, pytest.raises(CommandError):
        bootstrap()
    prompt.assert_not_called()
    assert get_user_model().objects.count() == 1
    assert not Organization.objects.exists()


def test_database_failure_is_redacted_and_rolls_back_user():
    with (
        patch(PROMPT, side_effect=[PASSWORD, PASSWORD]),
        patch(
            "accounts.models.Membership.objects.create", side_effect=DatabaseError("sensitive SQL")
        ),
        pytest.raises(CommandError) as error,
    ):
        bootstrap()
    assert "sensitive SQL" not in str(error.value)
    assert "database readiness" in str(error.value)
    assert not get_user_model().objects.exists()
    assert not Organization.objects.exists()
