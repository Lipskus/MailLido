from django.urls import path
from drf_spectacular.views import SpectacularAPIView
from rest_framework.permissions import IsAuthenticated

from accounts import certificates, demo, recovery, setup, views
from accounts import identity_views as identity
from accounts import maintenance as operations_admin
from accounts.team_control import team_control
from appearance.views import theme
from campaigns import operations, review, test_sending
from campaigns import views as campaigns
from contacts import import_sessions, search, workbooks
from contacts import records as contact_records
from contacts import views as contacts
from conversations import drafts, files
from conversations import views as conversations
from integrations.views import integrations, summary
from mailboxes import settings_views as mailbox_settings
from mailboxes import views as mailboxes
from mailboxes.control import control
from maildesk.dispatch import dispatch
from maildesk.library import library
from recipient_control import views as recipient_controls
from sales import reminders, reports
from sales import views as sales
from sales.insights import insights

urlpatterns = [
    path("api/v1/account/theme/", theme),
    path("api/v1/system/demo/", demo.dataset),
    path("api/v1/contact-imports/", import_sessions.collection),
    path("api/v1/contact-imports/<uuid:session_id>/", import_sessions.detail),
    path("api/v1/dispatch/", dispatch),
    path("api/v1/insights/", insights),
    path("api/v1/integrations/", integrations),
    path("api/v1/summary/", summary),
    path("api/v1/library/", library),
    path("api/v1/drafts/", drafts.collection),
    path("api/v1/drafts/<uuid:draft_id>/files/", files.mutate),
    path("api/v1/drafts/<uuid:draft_id>/", drafts.detail),
    path("api/v1/system/setup/", setup.checklist),
    path("api/v1/contacts/<uuid:contact_id>/outbound-block/", contact_records.outbound_block),
    path("api/v1/campaigns/<uuid:campaign_id>/draft/", campaigns.draft),
    path("api/v1/campaigns/<uuid:campaign_id>/test/", test_sending.send_test),
    path("api/v1/mailboxes/<uuid:mailbox_id>/test-message/", mailbox_settings.test_message),
    path("api/v1/system/storage/", operations_admin.storage),
    path("api/v1/system/storage/cleanup/", operations_admin.cleanup),
    path("api/v1/system/diagnostics/", operations_admin.diagnostics),
    path("api/v1/companies/", contact_records.companies),
    path("api/v1/companies/<uuid:company_id>/", contact_records.company),
    path("api/v1/contacts/segments/", contacts.segments),
    path("api/v1/contacts/segments/<uuid:segment_id>/members/", contacts.group_members),
    path("api/v1/contacts/segments/<uuid:segment_id>/", contacts.remove_segment),
    path("api/v1/contacts/tags/", contact_records.tags),
    path("api/v1/contacts/bulk/", contact_records.bulk),
    path("api/v1/contacts/<uuid:contact_id>/history/", contact_records.history),
    path("api/v1/mailboxes/<uuid:mailbox_id>/assignees/", conversations.assignees),
    path("api/v1/mailboxes/<uuid:mailbox_id>/settings/", mailbox_settings.settings),
    path("api/v1/mailboxes/<uuid:mailbox_id>/signatures/", mailbox_settings.signatures),
    path("api/v1/mailboxes/<uuid:mailbox_id>/grants/", mailbox_settings.grants),
    path("api/v1/certificates/", certificates.status),
    path("api/v1/certificates/jobs/", certificates.submit),
    path("api/v1/certificates/credential/", certificates.credential),
    path("api/v1/system/delivery/", operations.control),
    path("api/v1/outbox/", operations.ledger),
    path("api/v1/outbox/attempts/<uuid:attempt_id>/review/", operations.review),
    path("api/v1/reports/", reports.overview),
    path("api/v1/reports/export/", reports.export),
    path("api/v1/sales/assignees/", sales.assignees),
    path("api/v1/sales/opportunities/", sales.opportunities),
    path("api/v1/sales/opportunities/<uuid:opportunity_id>/", sales.opportunity),
    path("api/v1/tasks/", sales.tasks),
    path("api/v1/reminders/", reminders.collection),
    path("api/v1/reminders/<int:reminder_id>/", reminders.change),
    path("api/v1/tasks/<uuid:task_id>/", sales.task),
    path("api/v1/today/", sales.today),
    path("api/v1/messages/<uuid:message_id>/", conversations.delete_message),
    path("api/v1/correspondence/", conversations.send),
    path("api/v1/conversations/", conversations.collection),
    path("api/v1/conversations/<uuid:thread_id>/", conversations.detail),
    path("api/v1/attachments/<uuid:attachment_id>/", conversations.attachment),
    path("api/v1/mailboxes/<uuid:mailbox_id>/sync/", conversations.sync),
    path("api/v1/recipient-service/", recipient_controls.readiness),
    path("api/v1/recipient-service/<str:action>/", recipient_controls.check),
    path("api/v1/campaigns/review/", review.review),
    path("api/v1/campaigns/", campaigns.collection),
    path("api/v1/campaigns/<uuid:campaign_id>/preview/", campaigns.preview),
    path("api/v1/campaigns/<uuid:campaign_id>/<str:action>/", campaigns.transition),
    path("api/v1/contacts/", contacts.collection),
    path("api/v1/contacts/search/", search.search),
    path("api/v1/contacts/export/", contacts.export_contacts),
    path("api/v1/contacts/fields/", contacts.custom_fields),
    path("api/v1/contacts/import/correct/", contacts.correct_row),
    path("api/v1/contacts/import/xlsx/", workbooks.workbook),
    path("api/v1/contacts/import/<str:operation>/", contacts.import_contacts),
    path("api/v1/contacts/<uuid:contact_id>/", contacts.detail),
    path("api/v1/mailbox-control/", control),
    path("api/v1/mailboxes/", mailboxes.collection),
    path("api/v1/mailboxes/draft/test/<str:protocol>/", mailboxes.draft_test),
    path("api/v1/mailboxes/<uuid:mailbox_id>/", mailboxes.update),
    path("api/v1/mailboxes/<uuid:mailbox_id>/test/<str:protocol>/", mailboxes.saved_test),
    path("api/v1/auth/mfa/enroll/", identity.enroll),
    path("api/v1/auth/mfa/verify/", identity.verify),
    path("api/v1/auth/password/", identity.change_password),
    path("api/v1/auth/reauthenticate/", identity.reauthenticate),
    path("api/v1/security/other-sessions/", identity.other_sessions),
    path("api/v1/security/sessions/", identity.sessions),
    path("api/v1/security/sessions/<int:session_id>/", identity.sessions),
    path("api/v1/team-control/", team_control),
    path("api/v1/team/", identity.members),
    path("api/v1/team/<int:member_id>/", identity.members),
    path("api/v1/team/transfer/", identity.transfer),
    path("api/v1/team/transfer/resolve/", identity.transfer_decision),
    path("api/v1/team/invitations/", identity.invite),
    path("api/v1/team/invitations/<int:invitation_id>/", identity.invite),
    path("api/v1/auth/invitations/accept/", identity.accept_invitation),
    path("api/v1/security/audit/", identity.audit_log),
    path("health/live/", views.live),
    path("health/ready/", views.ready),
    path("api/v1/auth/csrf/", views.csrf),
    path("api/v1/auth/recovery/", recovery.request_link),
    path("api/v1/auth/recovery/confirm/", recovery.confirm),
    path("api/v1/auth/login/", views.sign_in),
    path("api/v1/auth/logout/", views.sign_out),
    path("api/v1/session/", views.session),
    path("api/v1/workspace/", views.workspace),
    path("api/v1/schema/", SpectacularAPIView.as_view(permission_classes=[IsAuthenticated])),
]
