from email import policy
from email.parser import BytesParser

import pytest

from mailboxes import transports


@pytest.mark.parametrize("outcome", ["accepted", "refused", "interrupted"])
def test_group_envelope_preflight_and_bcc_secrecy(monkeypatch, outcome):
    calls = []

    class SMTP:
        def __init__(self, *args, **kwargs):
            pass

        def ehlo(self):
            pass

        def login(self, *args):
            pass

        def mail(self, sender, options):
            calls.append(("mail", sender))
            return 250, b"OK"

        def rcpt(self, recipient):
            calls.append(("rcpt", recipient))
            return (
                (550, b"Denied")
                if outcome == "refused" and recipient == "hidden@example.test"
                else (250, b"OK")
            )

        def rset(self):
            calls.append(("reset", None))

        def data(self, wire):
            calls.append(("data", wire))
            if outcome == "interrupted":
                raise ConnectionResetError()
            return 250, b"Accepted"

        def quit(self):
            pass

        def close(self):
            pass

    monkeypatch.setattr(transports, "SMTPSSL", SMTP)
    result = transports.submit(
        {
            "tls": "implicit",
            "host": "unused.test",
            "port": 465,
            "username": "test",
            "password": "fixture",
        },
        "sender@example.test",
        "to@example.test",
        "Fixture",
        "Text",
        "<group@example.test>",
        cc=["cc@example.test"],
        bcc=["hidden@example.test"],
    )
    assert (
        result["state"]
        == {"accepted": "accepted", "refused": "rejected", "interrupted": "unknown"}[outcome]
    )
    assert [v for k, v in calls if k == "rcpt"] == [
        "to@example.test",
        "cc@example.test",
        "hidden@example.test",
    ]
    bodies = [v for k, v in calls if k == "data"]
    if outcome == "refused":
        assert not bodies and ("reset", None) in calls
    else:
        mime = BytesParser(policy=policy.default).parsebytes(bodies[0])
        assert mime["To"] == "to@example.test" and mime["Cc"] == "cc@example.test"
        assert mime["List-Unsubscribe"] is None and mime["List-Unsubscribe-Post"] is None
        assert mime["Bcc"] is None and b"hidden@example.test" not in bodies[0]


def test_recipient_roles_reject_duplicates_and_group_marketing():
    from conversations.views import CorrespondenceInput

    data = {
        "request_key": "00000000-0000-4000-8000-000000000001",
        "mailbox_id": "00000000-0000-4000-8000-000000000002",
        "recipient": "to@example.test",
        "subject": "Hello",
        "text": "Body",
        "cc": ["copy@example.test"],
    }
    assert CorrespondenceInput(data=data).is_valid()
    assert not CorrespondenceInput(data={**data, "bcc": ["TO@example.test"]}).is_valid()
    assert not CorrespondenceInput(data={**data, "purpose": "marketing"}).is_valid()
    assert not CorrespondenceInput(
        data={**data, "cc": ["a@example.test\r\nBcc: other@example.test"]}
    ).is_valid()
