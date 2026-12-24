from django.urls import path

from . import views

urlpatterns = [
    path("api/v2/people/", views.people),
    path("api/v2/people/import/", views.batch),
    path("api/v2/people/create/", views.create),
    path("api/v2/people/export/", views.export),
    path("api/v2/people/<uuid:person_id>/merge/", views.merge),
]
