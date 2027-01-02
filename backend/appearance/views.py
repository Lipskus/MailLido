import json

from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_http_methods
from rest_framework.exceptions import PermissionDenied

from accounts.permissions import WorkspaceAccess

from .models import Appearance


@never_cache
@require_http_methods(["GET", "PUT"])
@csrf_protect
def theme(request):
    try:
        WorkspaceAccess().has_permission(request, None)
    except PermissionDenied:
        return JsonResponse({"error": {"code": "forbidden"}}, status=403)
    if request.method == "GET":
        row = Appearance.objects.filter(user=request.user).first()
        return JsonResponse({"theme": row.theme if row else "system"})
    if request.content_type != "application/json" or len(request.body) > 256:
        return JsonResponse({"error": {"code": "invalid_request"}}, status=400)
    try:
        data = json.loads(request.body)
    except ValueError:
        data = None
    valid = ("system", "light", "dark")
    if not isinstance(data, dict) or data.keys() != {"theme"} or data["theme"] not in valid:
        return JsonResponse({"error": {"code": "invalid_theme"}}, status=400)
    Appearance.objects.update_or_create(user=request.user, defaults=data)
    return JsonResponse(data)
