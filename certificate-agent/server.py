"""mTLS-only certificate management; no Docker socket or arbitrary command API."""

import argparse
import json
import socket
import ssl
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from engine import Engine


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path != "/v1/status":
            return self.reply(404, {"error": "not_found"})
        self.reply(200, self.server.engine.targets())

    def do_POST(self):
        try:
            if self.headers.get("Transfer-Encoding"):
                raise ValueError
            size = int(self.headers.get("Content-Length", "0"))
            if not 1 <= size <= 262144:
                raise ValueError
            data = json.loads(self.rfile.read(size))
            if self.path == "/v1/credential" and set(data) == {"target", "token"}:
                result = self.server.engine.credential(data["target"], data["token"])
            elif self.path == "/v1/jobs":
                result = self.server.engine.submit(data)
            elif self.path == "/v1/challenge":
                result = self.server.engine.http_challenge(data)
            else:
                return self.reply(404, {"error": "not_found"})
            self.reply(200, result)
        except Exception:
            self.reply(400, {"error": "operation_rejected"})


class Server(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, address, engine, context):
        self.engine = engine
        self.context = context
        self.address_family = socket.AF_INET6 if ":" in address[0] else socket.AF_INET
        super().__init__(address, Handler)

    def get_request(self):
        connection, address = self.socket.accept()
        connection.settimeout(5)
        try:
            return self.context.wrap_socket(connection, server_side=True), address
        except Exception:
            connection.close()
            raise

    def handle_error(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--policy", type=Path, required=True)
    args = parser.parse_args()
    policy = json.loads(args.policy.read_text())
    engine = Engine(policy)
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    context.minimum_version = ssl.TLSVersion.TLSv1_2
    context.load_cert_chain(policy["tls"]["certificate"], policy["tls"]["key"])
    context.load_verify_locations(cafile=policy["tls"]["client_ca"])
    context.verify_mode = ssl.CERT_REQUIRED
    threading.Thread(target=engine.renewal_loop, daemon=True).start()
    Server((policy["bind"]["host"], policy["bind"]["port"]), engine, context).serve_forever()


if __name__ == "__main__":
    main()
