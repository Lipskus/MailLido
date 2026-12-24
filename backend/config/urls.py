from django.urls import path
from drf_spectacular.views import SpectacularAPIView
from rest_framework.permissions import IsAuthenticated

from accounts import views

urlpatterns = [
    path("health/live/", views.live),
    path("health/ready/", views.ready),
    path("api/v1/auth/csrf/", views.csrf),
    path("api/v1/auth/login/", views.sign_in),
    path("api/v1/auth/logout/", views.sign_out),
    path("api/v1/session/", views.session),
    path("api/v1/workspace/", views.workspace),
    path("api/v1/schema/", SpectacularAPIView.as_view(permission_classes=[IsAuthenticated])),
]
