"""Loopback-only SMTP sink for synthetic F2 messages. No relay or DNS lookup."""

import json
import smtplib
import socketserver
import sys
import threading
from email import policy
from email.parser import BytesParser


class Sink(socketserver.StreamRequestHandler):
    def handle(self):
        self.connection.settimeout(4)
        self.wfile.write(b"220 localhost\r\n")
        recipients = []
        while line := self.rfile.readline(2048):
            command = line.split()[0].upper()
            if command == b"QUIT":
                self.wfile.write(b"221 bye\r\n")
                return
            if command == b"RCPT":
                recipients.append(line.split(b"<")[1].split(b">")[0].decode("ascii"))
            elif command == b"DATA":
                self.wfile.write(b"354 end with dot\r\n")
                parts = []
                while chunk := self.rfile.readline(2048):
                    if chunk == b".\r\n":
                        break
                    parts.append(chunk[1:] if chunk.startswith(b"..") else chunk)
                self.server.messages.append((recipients, b"".join(parts)))
                recipients = []
            elif command not in (b"EHLO", b"HELO", b"MAIL"):
                self.wfile.write(b"502 unsupported\r\n")
                return
            self.wfile.write(b"250 ok\r\n")


def parse(raw):
    return BytesParser(policy=policy.default).parsebytes(raw)


def capture(originals):
    with socketserver.TCPServer(("127.0.0.1", 0), Sink) as server:
        server.messages = []
        worker = threading.Thread(target=server.handle_request, daemon=True)
        worker.start()
        with smtplib.SMTP(*server.server_address, local_hostname="localhost", timeout=5) as smtp:
            for raw in originals:
                letter = parse(raw)
                address = str(letter["To"])
                assert address in {"marta@port.example", "biuro@marina.example"}
                assert str(letter["From"]).endswith("@zespol.example")
                assert not smtp.sendmail(str(letter["From"]), [address], raw)
        worker.join(timeout=5)
        assert not worker.is_alive()
        result = []
        for original, (recipients, raw) in zip(originals, server.messages, strict=True):
            assert raw == original
            letter = parse(raw)
            assert not letter.defects and not letter["Cc"] and not letter["Bcc"]
            assert recipients == [str(letter["To"])]
            html = letter.get_body(preferencelist=("html",))
            result.append({
                "to": recipients[0],
                **({"html": html.get_content()} if html is not None else {}),
                "body": letter.get_body(preferencelist=("plain",)).get_content(),
                "files": [
                    [item.get_filename(), item.get_content()] for item in letter.iter_attachments()
                ],
            })
        return result


if __name__ == "__main__":
    print(json.dumps(capture([raw.encode("ascii") for raw in json.load(sys.stdin)])))
