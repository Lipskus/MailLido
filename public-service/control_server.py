"""Dedicated mTLS listener. Never mount this application behind recipient ingress."""

import os
import ssl

from gunicorn.app.base import BaseApplication


class ControlServer(BaseApplication):
    def load_config(self):
        for name, value in {
            "bind": os.environ.get("PUBLIC_CONTROL_BIND", "127.0.0.1:8002"),
            "certfile": os.environ["PUBLIC_CONTROL_CERT"],
            "keyfile": os.environ["PUBLIC_CONTROL_KEY"],
            "ca_certs": os.environ["PUBLIC_CONTROL_CLIENT_CA"],
            "cert_reqs": ssl.CERT_REQUIRED,
            "forwarded_allow_ips": "",
            "secure_scheme_headers": {},
            "accesslog": None,
            "workers": 2,
        }.items():
            self.cfg.set(name, value)

    def load(self):
        from recipient.control_wsgi import application

        return application


if __name__ == "__main__":
    ControlServer().run()
