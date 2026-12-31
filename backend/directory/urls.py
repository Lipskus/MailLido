from django.urls import path

from mailboxes import views as legacy

from . import (
    audiences,
    calls,
    departure,
    export_api,
    history,
    mailbox,
    ownership,
    policy,
    preferences,
    read_api,
    views,
)

urlpatterns = [
    path("api/v2/preferences/", preferences.account_preferences),
    path("api/v2/read-keys/", read_api.create),
    path("api/v2/read-keys/<uuid:identifier>/revoke/", read_api.revoke),
    path("api/v2/integration/threads/<uuid:thread_id>/subject/", read_api.subject),
    path("api/v2/calls/<uuid:task_id>/outcome/", calls.outcome),
    path("api/v2/team/<int:member_id>/departure/", departure.preview),
    path("api/v2/exports/", export_api.request_export),
    path("api/v2/exports/download/", export_api.download),
    path("api/v2/ownership/", ownership.offers),
    path("api/v2/ownership/resolve/", ownership.decision),
    path("api/v2/contact-window/", policy.contact_window),
    path("api/v2/fields/", views.fields),
    path("api/v2/people/<uuid:person_id>/custom/", views.custom),
    path("api/v2/audiences/", audiences.collection),
    path("api/v2/audiences/<uuid:identifier>/", audiences.detail),
    path("api/v2/mailboxes/", legacy.collection),
    path("api/v2/mailboxes/draft/test/<str:protocol>/", legacy.draft_test),
    path("api/v2/mailboxes/<uuid:mailbox_id>/", legacy.update),
    path("api/v2/mailboxes/<uuid:mailbox_id>/test/<str:protocol>/", mailbox.test_connection),
    path("api/v2/mailboxes/<uuid:mailbox_id>/activation/", mailbox.activation),
    path("api/v2/people/", views.people),
    path("api/v2/people/import/", views.batch),
    path("api/v2/people/create/", views.create),
    path("api/v2/people/export/", views.export),
    path("api/v2/people/<uuid:person_id>/affiliations/", views.affiliations),
    path("api/v2/people/<uuid:person_id>/affiliations/history/", history.changes),
    path("api/v2/people/<uuid:person_id>/decision/", policy.opportunity_decision),
    path("api/v2/people/<uuid:person_id>/merge/", views.merge),
]
