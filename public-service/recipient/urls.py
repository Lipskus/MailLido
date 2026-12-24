from django.db import connection
from django.http import JsonResponse
from django.urls import path
from django.views.decorators.http import require_GET

from preferences.tracking import visit
from preferences.views import unsubscribe


@require_GET
def live(request):
    return JsonResponse({"status": "ok", "service": "public"})


@require_GET
def ready(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except Exception:
        return JsonResponse({"status": "unavailable"}, status=503)
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path("t/<str:kind>/<uuid:handle>/<str:token>/", visit),
    path("u/<uuid:handle>/<str:token>/", unsubscribe),
    path("health/live/", live),
    path("health/ready/", ready),
]
