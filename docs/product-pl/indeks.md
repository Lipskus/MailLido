# Indeks źródeł i decyzji
[Spis treści](README.md) · [Porównanie funkcji](porownanie.md)
## Sekaro: nawigacja
Każda deklaracja Route z App.jsx, w tym przekierowania i ścieżki techniczne. Oznaczenia docelowe odpowiadają rozdziałom specyfikacji.
|Ścieżka|Widok / przekierowanie|Dokąd trafia praca|
|---|---|---|
| `/login` | kontrola sesji | A1 |
| `/*` | ProtectedRoute | A0 |
| `/` | Dashboard | A2 |
| `/campaigns` | Campaigns | K1 |
| `/campaigns/add` | AddCampaign | K1 |
| `/campaigns/:id` | CampaignWorkspace | K2 |
| `/crm` | Navigate | C1 |
| `/crm/automations` | Automations | R1 |
| `/crm/reports` | CrmReports | R3 |
| `/crm/groups` | ContactGroups | C5 |
| `/leads` | ContactsView | C1 |
| `/contacts-tools` | Leads | C1 |
| `/leads/:id` | LeadDetail | C2 |
| `/sales` | Sales | S1 |
| `/companies` | Companies | C4 |
| `/companies/:id` | Companies | C4 |
| `/templates` | Templates | K10 |
| `/inboxes` | Inboxes | U1 |
| `/unibox` | InboxView | P1 |
| `/domains` | Domains | U3 |
| `/schedule` | Schedule | K8 |
| `/analytics` | Analytics | R3 |
| `/settings` | Settings | U4 |
| `/deliverability-tips` | DeliverabilityTips | U3 |
| `/system-health` | SystemHealth | U7 |
| `/notifications` | Notifications | A3 |
| `*` | Navigate | A0 |

## MailLido: co zrobić z każdą z 60 pozycji prototypu
Numer służy wyłącznie do odszukania przykładu w [data.ts](https://github.com/Lipskus/MailLido/blob/5ca251f550ae9b233b4c8ea7de346e717b6b1728/next/web/src/data.ts). Wariant, komunikat lub okno nie wymaga osobnego miejsca w menu.
|Nr|Tytuł próbki|Cel|
|---|---|---|
|1|Dzisiaj|A2|
|2|Kontakty|C1|
|3|Anna Nowak|C2|
|4|Import kontaktów|C6|
|5|Kampanie|K1|
|6|Partnerzy DACH|K3|
|7|Edytor kampanii|K4|
|8|Partnerzy DACH|K6|
|9|Partnerzy DACH|K7|
|10|Dystrybutorzy PL|K8|
|11|Rozmowy|P1|
|12|Kosz|P5|
|13|Sprzedaż|S1|
|14|Oferta dla Northline|S2|
|15|Raporty|R3|
|16|Skrzynki pocztowe|U1|
|17|Dodaj skrzynkę|U1|
|18|Profil nadawcy|U2|
|19|Zespół i dostęp|U4|
|20|Usługi publiczne|U5|
|21|Kopie i odtwarzanie|U7|
|22|Zaloguj się|A1|
|23|Pierwsze uruchomienie|A1|
|24|Zrezygnować z wiadomości?|U6|
|25|Rozmowy · ciemny motyw|P1:motyw|
|26|Odpowiedź mobilna|P3:telefon|
|27|Ustawienia ogólne|A3|
|28|Wykluczenia|C8|
|29|Dziennik zdarzeń|U4|
|30|Firmy|C4|
|31|Grupy i segmenty|C5|
|32|Kalendarz|S4|
|33|Pola własne|C7|
|34|Stany interfejsu|A0:tylko-QA|
|35|Połącz konto|U1:dialog|
|36|Odłącz konto Microsoft|U1:dialog|
|37|Współpraca w regionie DACH|P2|
|38|Nowa wiadomość|P3|
|39|Szablony wiadomości|K10|
|40|Scal kontakty|C9|
|41|Powiązania z firmami|C4|
|42|Zaproszenie do zespołu|U4|
|43|Weryfikacja dwuetapowa|A1|
|44|Odzyskaj dostęp|A1|
|45|Załącznik w kwarantannie|P4|
|46|Niepewny wynik SMTP|K9|
|47|Przekaż własność|U4|
|48|Weryfikacja kopii|U7|
|49|Wymień certyfikat TLS|U5|
|50|Aktualizacje|U8|
|51|Rezygnacja zapisana|U6:wynik|
|52|Rezygnacja jest już aktywna|U6:wynik|
|53|Nieprawidłowy link|U6:błąd|
|54|Nie zapisano decyzji|U6:awaria|
|55|Potwierdź logowanie|A1:kod|
|56|Sesja wygasła|A1:sesja|
|57|Logowanie wstrzymane|A1:blokada|
|58|Witaj w MailLido|A1:start|
|59|Import częściowy|C6:wynik|
|60|Nowe zadanie|S3:panel|

## Sekaro: operacje według pliku
Statyczny spis metod HTTP z dekoratorów w app/routers, app/main i obu usług publicznych. Ścieżki są lokalne względem routera; punkt oznacza pusty sufiks. Nie jest to lista dostępnych z internetu adresów ani instrukcja uruchomienia. Obejmuje także stare i warunkowe adaptery.

### app/main.py · [main.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/main.py)

- `GET /api/status` → `api_status`
- `GET /darkmode-init.js` → `darkmode_init_js`
- `GET /` → `index`
- `GET /{full_path:path}` → `spa`

### app/routers/access.py · [access.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/access.py)

- `GET .` → `overview`
- `POST /roles` → `save_role`
- `PUT /roles/{id}` → `save_role`
- `POST /teams` → `save_team`
- `PUT /teams/{id}` → `save_team`
- `POST /users` → `create_user`
- `PUT /users/{id}` → `update_user`
- `POST /users/{id}/revoke-sessions` → `revoke`
- `GET /audit` → `history`

### app/routers/analytics.py · [analytics.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/analytics.py)

- `GET /daily` → `daily_analytics`
- `GET /report` → `recipient_report`

### app/routers/app_oauth.py · [app_oauth.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/app_oauth.py)

- `GET /oauth/app/google/authorize` → `app_google_authorize`
- `GET /oauth/app/google/callback` → `app_google_callback`
- `GET /oauth/app/microsoft/authorize` → `app_microsoft_authorize`
- `GET /oauth/app/microsoft/callback` → `app_microsoft_callback`

### app/routers/auth.py · [auth.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/auth.py)

- `GET /setup-status` → `setup_status`
- `POST /restore-setup/metadata` → `restore_setup_metadata`
- `POST /restore-setup/preview` → `restore_setup_preview`
- `POST /restore-setup/execute` → `restore_setup_execute`
- `POST /register` → `register`
- `POST /login` → `login`
- `POST /refresh` → `refresh_token`
- `POST /logout` → `logout`
- `GET /me` → `get_me`
- `PUT /change-password` → `change_password`
- `POST /users` → `create_user`
- `GET /users` → `list_users`
- `POST /api-keys` → `create_api_key`
- `GET /api-keys` → `list_api_keys`
- `DELETE /api-keys/{key_id}` → `revoke_api_key`

### app/routers/automation.py · [automation.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/automation.py)

- `GET /rules` → `rules`
- `POST /rules` → `create`
- `PUT /rules/{id}` → `update`
- `POST /rules/{id}/enabled` → `toggle`
- `GET /rules/{id}/preview` → `rule_preview`
- `POST /scan` → `scan_now`
- `GET /runs` → `runs`
- `POST /runs/{id}/decision` → `decide`
- `GET /rules/{id}/audit` → `history`
- `GET /contacts/{id}/tags` → `tags`

### app/routers/backup.py · [backup.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/backup.py)

- `GET /config` → `get_backup_settings`
- `PUT /config` → `put_backup_settings`
- `PUT /encryption` → `put_backup_encryption`
- `POST /run` → `run_backup_now`
- `POST /download` → `download_backup`
- `POST /restore/metadata` → `restore_metadata`
- `POST /restore/preview` → `restore_preview`
- `POST /restore/execute` → `restore_execute`

### app/routers/backup_remote.py · [backup_remote.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/backup_remote.py)

- `GET .` → `config`
- `PUT .` → `save`
- `POST /test` → `test`
- `GET /files` → `files`
- `POST /download` → `download`
- `GET /history` → `history`

### app/routers/beacon_ingest.py · [beacon_ingest.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/beacon_ingest.py)

- `POST /api/beacon/ingest` → `beacon_ingest`
- `POST /api/beacon/ingest/` → `beacon_ingest`

### app/routers/campaigns.py · [campaigns.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/campaigns.py)

- `GET .` → `list_campaigns`
- `GET /has-leads` → `campaigns_have_leads`
- `POST .` → `create_campaign`
- `POST /reorder` → `reorder_campaigns`
- `GET /{campaign_id}` → `get_campaign`
- `DELETE /{campaign_id}` → `delete_campaign`
- `GET /{campaign_id}/preflight` → `campaign_preflight`
- `POST /{campaign_id}/start` → `start_campaign`
- `POST /{campaign_id}/pause` → `pause_campaign`
- `POST /{campaign_id}/send-attempts/{slot_id}/reset` → `reset_uncertain_send_attempt`
- `PATCH /{campaign_id}` → `update_campaign`
- `POST /{campaign_id}/duplicate` → `duplicate_campaign`
- `GET /{campaign_id}/sequences` → `list_sequences`
- `POST /{campaign_id}/sequences` → `create_sequence`
- `PATCH /{campaign_id}/sequences/{sequence_id}` → `update_sequence`
- `DELETE /{campaign_id}/sequences/{sequence_id}` → `delete_sequence`
- `GET /{campaign_id}/sequences/{sequence_id}/variants` → `list_variants`
- `POST /{campaign_id}/sequences/{sequence_id}/variants` → `create_variant`
- `PATCH /{campaign_id}/sequences/{sequence_id}/variants/{variant_id}` → `update_variant`
- `DELETE /{campaign_id}/sequences/{sequence_id}/variants/{variant_id}` → `delete_variant`
- `GET /{campaign_id}/leads` → `list_campaign_leads`
- `PATCH /{campaign_id}/leads/{lead_id}` → `patch_campaign_lead`
- `POST /{campaign_id}/reconcile-personalized` → `reconcile_personalized_endpoint`
- `PATCH /{campaign_id}/leads/{lead_id}/custom-email/{sequence_id}` → `write_custom_email`
- `POST /{campaign_id}/preview` → `preview_email`
- `POST /{campaign_id}/send-test` → `send_test_email`
- `GET /{campaign_id}/queue` → `list_queue`
- `GET /{campaign_id}/analytics/steps` → `step_analytics`
- `GET /{campaign_id}/sent` → `list_sent_emails`
- `DELETE /{campaign_id}/leads/{lead_id}` → `remove_lead_from_campaign`
- `POST /{campaign_id}/contact-groups/{list_id}` → `add_contact_group_to_campaign`
- `POST /{campaign_id}/leads` → `bulk_add_leads_to_campaign`
- `POST /{campaign_id}/leads/verify` → `trigger_verification_for_campaign`
- `GET /{campaign_id}/leads/verification-status` → `get_verification_status`
- `GET /{campaign_id}/leads/export` → `export_campaign_leads`
- `POST /{campaign_id}/leads/import` → `import_campaign_leads`
- `POST /{campaign_id}/leads/detect-providers` → `detect_campaign_lead_providers`

### app/routers/contact_fields.py · [contact_fields.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/contact_fields.py)

- `GET .` → `list_contact_fields`
- `POST .` → `create_contact_field`
- `PATCH /{field_id}` → `update_contact_field`
- `DELETE /{field_id}` → `delete_contact_field`

### app/routers/contact_languages.py · [contact_languages.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/contact_languages.py)

- `GET .` → `languages`
- `POST .` → `update`

### app/routers/crm.py · [crm.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/crm.py)

- `GET /companies` → `companies`
- `POST /companies` → `create_company`
- `GET /companies/{company_id}` → `company_detail`
- `PATCH /companies/{company_id}` → `update_company`
- `POST /companies/{company_id}/archive` → `archive_company`
- `GET /contacts/{lead_id}` → `contact`
- `PATCH /contacts/{lead_id}/kind` → `contact_kind`
- `POST /contacts/{lead_id}/addresses` → `add_address`
- `DELETE /contacts/{lead_id}/addresses/{address_id}` → `remove_address`
- `POST /contacts/{lead_id}/notes` → `add_note`
- `POST /contacts/{lead_id}/companies` → `link_company`
- `DELETE /contacts/{lead_id}/companies/{company_id}` → `unlink_company`
- `GET /contacts/{lead_id}/merge-preview` → `preview`
- `POST /contacts/{lead_id}/merge` → `merge`

### app/routers/crm_reports.py · [crm_reports.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/crm_reports.py)

- `GET .` → `report`

### app/routers/diagnostics.py · [diagnostics.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/diagnostics.py)

- `POST /domains/{domain}` → `check_domain`
- `GET /mailboxes` → `mailbox_diagnostics`

### app/routers/email_provider.py · [email_provider.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/email_provider.py)

- `GET /detect` → `detect`

### app/routers/gmail_oauth.py · [gmail_oauth.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/gmail_oauth.py)

- `GET /api/gmail/status` → `gmail_oauth_status`
- `GET /api/gmail/accounts` → `list_gmail_accounts`
- `GET /api/gmail/permissions` → `check_gmail_permissions`
- `GET /oauth/google/authorize` → `google_authorize`
- `GET /oauth/google/callback` → `google_callback`
- `DELETE /api/gmail/accounts/{account_id}` → `disconnect_gmail`
- `POST /api/oauth/connect-url` → `generate_connect_url_new_inbox`
- `GET /oauth/connect/{token}` → `oauth_connect_redirect`
- `GET /oauth/connected` → `oauth_connected`

### app/routers/gmail_private.py · [gmail_private.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/gmail_private.py)

- `GET /status` → `status`
- `POST /authorize` → `authorize`
- `GET /callback` → `callback`

### app/routers/inbox.py · [inbox.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/inbox.py)

- `GET .` → `list_inboxes`
- `POST .` → `create_inbox`
- `GET /{inbox_id}` → `get_inbox`
- `GET /{inbox_id}/beacon/pending-registration-count` → `beacon_pending_registration_count`
- `PATCH /{inbox_id}` → `update_inbox`
- `POST /{inbox_id}/beacon/connect` → `beacon_connect`
- `POST /{inbox_id}/beacon/connect-from` → `beacon_connect_from_inbox`
- `POST /{inbox_id}/beacon/disconnect` → `beacon_disconnect`
- `POST /{inbox_id}/pause` → `pause_inbox`
- `POST /{inbox_id}/unpause` → `unpause_inbox`
- `DELETE /{inbox_id}` → `delete_inbox`
- `POST /{inbox_id}/generate-connect-url` → `generate_connect_url`

### app/routers/leads.py · [leads.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/leads.py)

- `GET .` → `list_leads`
- `GET /export` → `export_leads_csv`
- `POST /archive` → `archive_contacts`
- `POST /bulk-delete` → `bulk_delete_leads`
- `POST /bulk-status` → `bulk_update_lead_status`
- `POST /bulk-recover` → `bulk_recover_leads`
- `POST /recover-import` → `import_recover_csv`
- `POST .` → `create_lead`
- `POST /mark-replied` → `mark_lead_replied`
- `POST /import/preview` → `preview_contacts_import`
- `POST /import` → `import_contacts_file`
- `GET /lists` → `list_contact_lists`
- `POST /lists` → `create_contact_list`
- `POST /lists/{list_id}/members` → `add_contact_list_members`
- `POST /lists/{list_id}/members/remove` → `remove_contact_list_members`
- `DELETE /lists/{list_id}` → `delete_contact_list`
- `GET /suppression` → `list_suppression_entries`
- `POST /suppression` → `create_suppression_entry`
- `DELETE /suppression/{entry_id}` → `delete_suppression_entry`
- `GET /{lead_id}` → `get_lead`
- `PATCH /{lead_id}` → `update_lead`
- `POST /{lead_id}/recover` → `recover_lead`
- `DELETE /{lead_id}` → `delete_lead`
- `GET /{lead_id}/history` → `get_lead_history`
- `GET /{lead_id}/replies` → `get_lead_replies`

### app/routers/mail_identity.py · [mail_identity.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/mail_identity.py)

- `GET /{inbox_id}/identity` → `read`
- `PUT /{inbox_id}/identity` → `save`
- `POST /{inbox_id}/identity-preview` → `preview`

### app/routers/notifications.py · [notifications.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/notifications.py)

- `GET .` → `list_notifications`
- `PATCH /{notification_id}/read` → `mark_notification_read`
- `POST /read-all` → `mark_all_read`
- `DELETE /{notification_id}` → `delete_notification`
- `GET /unread-count` → `unread_count`
- `GET /config` → `get_notification_config`
- `PUT /config` → `update_notification_config`

### app/routers/office365_oauth.py · [office365_oauth.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/office365_oauth.py)

- `GET /api/office365/status` → `office365_oauth_status`
- `GET /api/office365/accounts` → `list_office365_accounts`
- `GET /oauth/office365/authorize` → `office365_authorize`
- `GET /oauth/office365/callback` → `office365_callback`
- `DELETE /api/office365/accounts/{account_id}` → `disconnect_office365`

### app/routers/office365_private.py · [office365_private.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/office365_private.py)

- `GET /status` → `status`
- `POST /authorize` → `authorize`
- `GET /callback` → `callback`

### app/routers/office365_webhook.py · [office365_webhook.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/office365_webhook.py)

- `GET /api/office365/graph-webhook/subscriptions` → `list_graph_subscriptions`
- `POST /api/office365/graph-webhook/subscriptions/{inbox_id}` → `create_or_renew_subscription`
- `DELETE /api/office365/graph-webhook/subscriptions/{inbox_id}` → `delete_subscription`
- `POST /api/office365/graph-webhook/notifications` → `handle_graph_notifications`

### app/routers/public_endpoint.py · [public_endpoint.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/public_endpoint.py)

- `GET /status` → `status`
- `GET /capabilities` → `capabilities`

### app/routers/sales.py · [sales.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/sales.py)

- `GET /pipelines` → `pipelines`
- `POST /pipelines` → `pipeline_create`
- `PUT /pipelines/{id}` → `pipeline_update`
- `GET /opportunities` → `deals`
- `POST /opportunities` → `deal_create`
- `PUT /opportunities/{id}` → `deal_update`
- `GET /activities` → `activities`
- `POST /activities` → `activity_create`
- `PUT /activities/{id}` → `activity_update`
- `GET /history/{entity}/{id}` → `history`

### app/routers/schedule.py · [schedule.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/schedule.py)

- `GET /sent` → `global_sent`
- `GET /scheduled` → `global_scheduled`
- `GET /sent/{log_id}` → `sent_detail`
- `GET /scheduled/{slot_id}` → `scheduled_detail`
- `POST /sent/{log_id}/open` → `log_open`
- `POST /sent/{log_id}/click` → `log_click`
- `GET /stats` → `global_stats`
- `POST /recalculate-all` → `recalculate_all_endpoint`
- `POST /validate-queue` → `validate_queue`

### app/routers/settings.py · [settings.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/settings.py)

- `GET /webhooks/events` → `list_webhook_events`
- `GET /webhooks` → `list_webhooks`
- `POST /webhooks` → `create_webhook`
- `PATCH /webhooks/{webhook_id}` → `update_webhook`
- `DELETE /webhooks/{webhook_id}` → `delete_webhook`
- `POST /webhooks/{webhook_id}/test` → `test_webhook`
- `POST /webhooks/{webhook_id}/test-event` → `test_webhook_with_event`
- `GET /gmail-sync` → `get_gmail_sync`
- `POST /gmail-sync` → `save_gmail_sync`
- `GET /time-offset` → `get_time_offset`
- `POST /time-offset` → `set_time_offset`
- `GET /test-mode` → `get_test_mode_endpoint`
- `POST /test-mode` → `set_test_mode_endpoint`
- `POST /add-opens` → `add_opens_to_all_sent`
- `GET /scheduling-strategy` → `get_scheduling_strategy_endpoint`
- `POST /scheduling-strategy` → `set_scheduling_strategy_endpoint`
- `GET /mcp-setup` → `get_mcp_setup`
- `GET /server-info` → `get_server_info`
- `POST /register-tracking-domain-pending` → `register_tracking_domain_pending`
- `GET /verify-tracking-domain` → `verify_tracking_domain`
- `GET /ai` → `get_all_ai_settings`
- `GET /ai/providers` → `list_ai_providers`
- `GET /ai/providers/{provider}/models` → `list_ai_models`
- `GET /ai/{feature_id}` → `get_ai_feature_settings`
- `POST /ai/{feature_id}` → `save_ai_feature_settings`
- `POST /ai/{feature_id}/verify` → `verify_ai_feature_settings`
- `GET /known-ips` → `list_known_ips`
- `POST /known-ips` → `add_known_ip`
- `DELETE /known-ips/{ip_id}` → `delete_known_ip`
- `POST /known-ips/heartbeat` → `known_ip_heartbeat`
- `GET /email-verification` → `get_email_verification_settings`
- `POST /email-verification` → `save_email_verification_settings`
- `POST /email-verification/test` → `test_email_verification`
- `POST /email-verification/test-custom` → `test_custom_email_verification`

### app/routers/smtp.py · [smtp.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/smtp.py)

- `POST /test` → `test_draft`
- `GET /accounts` → `list_smtp_accounts`
- `GET /inboxes/{inbox_id}` → `get_smtp_account`
- `PUT /inboxes/{inbox_id}` → `upsert_smtp_account`
- `POST /inboxes/{inbox_id}/test` → `test_smtp_account`
- `DELETE /inboxes/{inbox_id}` → `disconnect_smtp`
- `PUT /inboxes/{inbox_id}/retention` → `update_retention`
- `GET /inboxes/{inbox_id}/archive` → `archive_status`
- `GET /inboxes/{inbox_id}/archive/{archive_id}/eml` → `download_archive`

### app/routers/system_health.py · [system_health.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/system_health.py)

- `GET .` → `get_system_health`

### app/routers/templates.py · [templates.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/templates.py)

- `GET .` → `list_templates`
- `GET /{template_id}` → `get_template`
- `POST .` → `create_template`
- `PATCH /{template_id}` → `rename_template`
- `POST /{template_id}/versions` → `create_template_version`
- `DELETE /{template_id}` → `delete_template`
- `POST /preview/render` → `preview_template`
- `POST /actions/test-send` → `test_send_template`

### app/routers/test_mode.py · [test_mode.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/test_mode.py)

- `GET /status` → `test_status`
- `POST /status` → `set_test_status`

### app/routers/tracking.py · [tracking.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/tracking.py)

- `GET /o/{token}` → `open_pixel`
- `GET /c/{token}` → `click_redirect`
- `GET /u/{token}` → `unsubscribe`
- `GET /api/caddy/ask` → `caddy_ask`
- `GET /api/tracking-probe` → `tracking_probe`

### app/routers/ui.py · [ui.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/ui.py)

- `GET /unibox` → `inbox_view`
- `POST /contacts` → `create_contact`
- `POST /reply` → `reply_from_inbox`

### app/routers/unibox.py · [unibox.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/routers/unibox.py)

- `GET .` → `get_unibox`
- `POST /conversation-folder` → `change_conversation_folder`
- `GET /status` → `get_unibox_status`
- `GET /notifications` → `get_unibox_notifications`
- `POST /threads/{thread_id}/mark-read` → `mark_unibox_thread_read`
- `POST /sync` → `trigger_unibox_sync`
- `POST /load-more` → `trigger_unibox_load_more`
- `GET /threads/{thread_id}` → `get_unibox_thread`
- `POST /send` → `send_unibox_email`
- `GET /events` → `unibox_events_sse`
- `POST /gmail/push` → `gmail_push_webhook`

### public_endpoint/server.py · [server.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/public_endpoint/server.py)

- `GET /` → `root`
- `GET /o/{token}` → `opened`
- `GET /c/{token}` → `clicked`
- `GET/POST /u/{token}` → `unsubscribe`
- `GET /v1/status` → `status`
- `POST /v1/register` → `register`
- `GET /v1/events` → `events`
- `POST /v1/ack` → `ack`
- `POST /v1/check` → `check`

### public_unsubscribe/server.py · [server.py](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/public_unsubscribe/server.py)

- `GET/POST /u/{token}` → `unsubscribe`

Łącznie: 296 deklaracji (GET/POST we wspólnym dekoratorze liczone raz).

## MailLido: punkty porównania
Wzorce Django, a nie liczba funkcji. Jedna ścieżka może mieć kilka działań. V2 to konfiguracja testowa.

### backend/config/urls.py · [urls.py](https://github.com/Lipskus/MailLido/blob/5ca251f550ae9b233b4c8ea7de346e717b6b1728/backend/config/urls.py)

- `api/v1/system/demo/` → `demo.dataset`
- `api/v1/contact-imports/` → `import_sessions.collection`
- `api/v1/contact-imports/<uuid:session_id>/` → `import_sessions.detail`
- `api/v1/drafts/` → `drafts.collection`
- `api/v1/drafts/<uuid:draft_id>/files/` → `files.mutate`
- `api/v1/drafts/<uuid:draft_id>/` → `drafts.detail`
- `api/v1/system/setup/` → `setup.checklist`
- `api/v1/contacts/<uuid:contact_id>/outbound-block/` → `contact_records.outbound_block`
- `api/v1/campaigns/<uuid:campaign_id>/draft/` → `campaigns.draft`
- `api/v1/campaigns/<uuid:campaign_id>/test/` → `test_sending.send_test`
- `api/v1/mailboxes/<uuid:mailbox_id>/test-message/` → `mailbox_settings.test_message`
- `api/v1/system/storage/` → `operations_admin.storage`
- `api/v1/system/storage/cleanup/` → `operations_admin.cleanup`
- `api/v1/system/diagnostics/` → `operations_admin.diagnostics`
- `api/v1/companies/` → `contact_records.companies`
- `api/v1/companies/<uuid:company_id>/` → `contact_records.company`
- `api/v1/contacts/segments/` → `contacts.segments`
- `api/v1/contacts/segments/<uuid:segment_id>/members/` → `contacts.group_members`
- `api/v1/contacts/segments/<uuid:segment_id>/` → `contacts.remove_segment`
- `api/v1/contacts/tags/` → `contact_records.tags`
- `api/v1/contacts/bulk/` → `contact_records.bulk`
- `api/v1/contacts/<uuid:contact_id>/history/` → `contact_records.history`
- `api/v1/mailboxes/<uuid:mailbox_id>/assignees/` → `conversations.assignees`
- `api/v1/mailboxes/<uuid:mailbox_id>/settings/` → `mailbox_settings.settings`
- `api/v1/mailboxes/<uuid:mailbox_id>/signatures/` → `mailbox_settings.signatures`
- `api/v1/mailboxes/<uuid:mailbox_id>/grants/` → `mailbox_settings.grants`
- `api/v1/certificates/` → `certificates.status`
- `api/v1/certificates/jobs/` → `certificates.submit`
- `api/v1/certificates/credential/` → `certificates.credential`
- `api/v1/system/delivery/` → `operations.control`
- `api/v1/outbox/` → `operations.ledger`
- `api/v1/outbox/attempts/<uuid:attempt_id>/review/` → `operations.review`
- `api/v1/reports/` → `reports.overview`
- `api/v1/reports/export/` → `reports.export`
- `api/v1/sales/assignees/` → `sales.assignees`
- `api/v1/sales/opportunities/` → `sales.opportunities`
- `api/v1/sales/opportunities/<uuid:opportunity_id>/` → `sales.opportunity`
- `api/v1/tasks/` → `sales.tasks`
- `api/v1/reminders/` → `reminders.collection`
- `api/v1/reminders/<int:reminder_id>/` → `reminders.change`
- `api/v1/tasks/<uuid:task_id>/` → `sales.task`
- `api/v1/today/` → `sales.today`
- `api/v1/messages/<uuid:message_id>/` → `conversations.delete_message`
- `api/v1/correspondence/` → `conversations.send`
- `api/v1/conversations/` → `conversations.collection`
- `api/v1/conversations/<uuid:thread_id>/` → `conversations.detail`
- `api/v1/attachments/<uuid:attachment_id>/` → `conversations.attachment`
- `api/v1/mailboxes/<uuid:mailbox_id>/sync/` → `conversations.sync`
- `api/v1/recipient-service/` → `recipient_controls.readiness`
- `api/v1/recipient-service/<str:action>/` → `recipient_controls.check`
- `api/v1/campaigns/review/` → `review.review`
- `api/v1/campaigns/` → `campaigns.collection`
- `api/v1/campaigns/<uuid:campaign_id>/preview/` → `campaigns.preview`
- `api/v1/campaigns/<uuid:campaign_id>/<str:action>/` → `campaigns.transition`
- `api/v1/contacts/` → `contacts.collection`
- `api/v1/contacts/export/` → `contacts.export_contacts`
- `api/v1/contacts/fields/` → `contacts.custom_fields`
- `api/v1/contacts/import/correct/` → `contacts.correct_row`
- `api/v1/contacts/import/xlsx/` → `workbooks.workbook`
- `api/v1/contacts/import/<str:operation>/` → `contacts.import_contacts`
- `api/v1/contacts/<uuid:contact_id>/` → `contacts.detail`
- `api/v1/mailboxes/` → `mailboxes.collection`
- `api/v1/mailboxes/draft/test/<str:protocol>/` → `mailboxes.draft_test`
- `api/v1/mailboxes/<uuid:mailbox_id>/` → `mailboxes.update`
- `api/v1/mailboxes/<uuid:mailbox_id>/test/<str:protocol>/` → `mailboxes.saved_test`
- `api/v1/auth/mfa/enroll/` → `identity.enroll`
- `api/v1/auth/mfa/verify/` → `identity.verify`
- `api/v1/auth/reauthenticate/` → `identity.reauthenticate`
- `api/v1/security/sessions/` → `identity.sessions`
- `api/v1/security/sessions/<int:session_id>/` → `identity.sessions`
- `api/v1/team/` → `identity.members`
- `api/v1/team/<int:member_id>/` → `identity.members`
- `api/v1/team/transfer/` → `identity.transfer`
- `api/v1/team/invitations/` → `identity.invite`
- `api/v1/team/invitations/<int:invitation_id>/` → `identity.invite`
- `api/v1/auth/invitations/accept/` → `identity.accept_invitation`
- `api/v1/security/audit/` → `identity.audit_log`
- `health/live/` → `views.live`
- `health/ready/` → `views.ready`
- `api/v1/auth/csrf/` → `views.csrf`
- `api/v1/auth/login/` → `views.sign_in`
- `api/v1/auth/logout/` → `views.sign_out`
- `api/v1/session/` → `views.session`
- `api/v1/workspace/` → `views.workspace`
- `api/v1/schema/` → `SpectacularAPIView.as_view(permission_classes=[IsAuthenticated])`

### backend/directory/urls.py · [urls.py](https://github.com/Lipskus/MailLido/blob/5ca251f550ae9b233b4c8ea7de346e717b6b1728/backend/directory/urls.py)

- `api/v2/fields/` → `views.fields`
- `api/v2/people/<uuid:person_id>/custom/` → `views.custom`
- `api/v2/audiences/` → `audiences.collection`
- `api/v2/audiences/<uuid:identifier>/` → `audiences.detail`
- `api/v2/mailboxes/` → `legacy.collection`
- `api/v2/mailboxes/draft/test/<str:protocol>/` → `legacy.draft_test`
- `api/v2/mailboxes/<uuid:mailbox_id>/` → `legacy.update`
- `api/v2/mailboxes/<uuid:mailbox_id>/test/<str:protocol>/` → `mailbox.test_connection`
- `api/v2/mailboxes/<uuid:mailbox_id>/activation/` → `mailbox.activation`
- `api/v2/people/` → `views.people`
- `api/v2/people/import/` → `views.batch`
- `api/v2/people/create/` → `views.create`
- `api/v2/people/export/` → `views.export`
- `api/v2/people/<uuid:person_id>/affiliations/` → `views.affiliations`
- `api/v2/people/<uuid:person_id>/merge/` → `views.merge`

### public-service/recipient/urls.py · [urls.py](https://github.com/Lipskus/MailLido/blob/5ca251f550ae9b233b4c8ea7de346e717b6b1728/public-service/recipient/urls.py)

- `t/<str:kind>/<uuid:handle>/<str:token>/` → `visit`
- `u/<uuid:handle>/<str:token>/` → `unsubscribe`
- `health/live/` → `live`
- `health/ready/` → `ready`

### public-service/recipient/control_urls.py · [control_urls.py](https://github.com/Lipskus/MailLido/blob/5ca251f550ae9b233b4c8ea7de346e717b6b1728/public-service/recipient/control_urls.py)

- `control/v1/<str:operation>/` → `control`
