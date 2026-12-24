# Signing outbound messages

Optional S/MIME signing applies to all SMTP messages from a configured mailbox, including tests, replies and queued messages signed after enrollment. This signs the MIME body and attachments; it does not encrypt mail or verify inbound signatures. The key is encrypted with the private service encryption keyring. Protect backup files and maintain the keyring separately. Application workers necessarily have signing access. Keep the original PKCS#12 bundle and password outside MailLido.

Use an operator terminal in the private service. Find the mailbox UUID in the private mailbox API or via the management shell. Provide a temporary, protected, read-only file to the one-off container, outside the repository. Example from the production core installation directory:

```sh
docker compose -f compose.json run --rm --no-deps -v /secure/sender.p12:/tmp/sender.p12:ro api python manage.py mailbox_signing --mailbox MAILBOX_UUID --p12 /tmp/sender.p12
```

Ensure the container user can read the mounted file. Enter the password at the hidden terminal prompt. Require an emailProtection certificate with a matching RFC822 SAN, RSA (at least 2048 bits) or EC (at least 256 bits). Check issuer trust, chain and revocation separately. The panel reports configuration and expiry, not trust. A bad import preserves the existing signer. Renew using the same command. Use the existing mailbox test workflow with an authorized recipient to check client interoperability.

If signing fails at submission the transport refuses the message before SMTP instead of falling back to unsigned mail. Investigate failed attempts manually. To explicitly return to unsigned delivery, use the same management command with `--disable` instead of `--p12 PATH`. Pause and drain workers before configuration changes if pending messages must retain a particular signing identity.
