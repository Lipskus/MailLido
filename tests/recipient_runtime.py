"""Disposable integration process. Not a deployment entrypoint."""
import os
import sys

from django.core.management import call_command

project, database, mode, bind = sys.argv[1:]
sys.path.insert(0, project)
os.environ.setdefault("PUBLIC_SECRET_KEY", "integration-only-public-secret-" * 4)
from recipient import settings
settings.DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": database}}

if mode == "migrate":
    os.environ["DJANGO_SETTINGS_MODULE"] = "recipient.settings"
    import django
    django.setup()
    call_command("migrate", verbosity=0)
elif mode == "control":
    os.environ["PUBLIC_CONTROL_BIND"] = bind
    from control_server import ControlServer
    ControlServer().run()
else:
    from gunicorn.app.base import BaseApplication
    class RecipientServer(BaseApplication):
        def load_config(self):
            self.cfg.set("bind", bind)
            self.cfg.set("accesslog", None)
            self.cfg.set("errorlog", "/dev/null")
        def load(self):
            from recipient.wsgi import application
            return application
    RecipientServer().run()
