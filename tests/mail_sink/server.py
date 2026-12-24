"""Discard-only SMTP fixture. Never forwards or persists message content."""
import threading
from aiosmtpd.controller import Controller


class Sink:
    async def handle_RCPT(self, server, session, envelope, address, rcpt_options):
        if not address.lower().endswith('.test'):
            return '550 Only reserved .test recipients are accepted'
        envelope.rcpt_tos.append(address)
        return '250 OK'

    async def handle_DATA(self, server, session, envelope):
        return '250 Discarded by test sink'


controller=Controller(Sink(), hostname='0.0.0.0', port=2525, data_size_limit=65536)
controller.start()
threading.Event().wait()
