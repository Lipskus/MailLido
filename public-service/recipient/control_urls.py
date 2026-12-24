from django.urls import path

from preferences.views import control

urlpatterns = [path("control/v1/<str:operation>/", control)]
