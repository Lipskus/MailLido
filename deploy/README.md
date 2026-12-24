# Development packaging

These two Compose projects are development-only and intentionally have separate default networks, databases, volumes and credential names. They do not yet implement production ingress, host firewall rules, VPN, certificates, the control protocol or the installer. No shared external network is declared. Different networks alone are not proof of host-compromise or host-routing containment.

Create independent secrets in local, ignored files using your secret manager. Set CORE_SECRET_KEY and PUBLIC_SECRET_KEY to separate random strings of at least 50 characters. Set separate CORE_DB_PASSWORD and PUBLIC_DB_PASSWORD. Set CORE_ENCRYPTION_KEYS to a separately generated Fernet key (cryptography.fernet.Fernet.generate_key()); keep recovery copies outside database backups. Never reuse production credentials here. Pass the respective file with --env-file; do not copy core credentials into the public file.

From the repository root:

```sh
docker compose --env-file /path/to/core.env -f deploy/core.dev.yaml up -d --build
docker compose --env-file /path/to/core.env -f deploy/core.dev.yaml exec api python manage.py migrate
docker compose --env-file /path/to/core.env -f deploy/core.dev.yaml exec api python manage.py createsuperuser
docker compose --env-file /path/to/core.env -f deploy/core.dev.yaml exec api python manage.py bootstrap_workspace YOUR_USERNAME
docker compose --env-file /path/to/public.env -f deploy/public.dev.yaml up -d --build
docker compose --env-file /path/to/public.env -f deploy/public.dev.yaml exec api python manage.py migrate
```

Run the frontend locally as described in [development](../docs/development.md). No ports for PostgreSQL or Redis are published. Only loopback API ports 8000/8001 are published; do not change these bindings to public addresses. Sending is absent; the Django email backend discards mail. The internal discard-only SMTP fixture accepts reserved .test recipients on mail-sink:2525; it neither stores nor forwards messages. No SMTP port is published.

Development base images are pinned by digest in base-images.json and Compose/Dockerfiles. Production release packaging and provenance remain P8 work. Redis 8 offers multiple licensing choices; this project selects its AGPLv3 option for the separate unmodified development service and must ship corresponding notices/source information with distribution. Container build/runtime validation in CI is distinct from a two-host isolation test.

The optional control process runs `python control_server.py` from the public-service image. It requires PUBLIC_CONTROL_CERT, PUBLIC_CONTROL_KEY and PUBLIC_CONTROL_CLIENT_CA file paths and defaults to loopback port 8002. This listener uses mutual TLS directly; never route recipient traffic to it or substitute client-supplied identity headers. Production certificate mounting/ingress remains P8.
