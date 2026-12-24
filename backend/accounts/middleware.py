import json
import logging
import uuid

logger = logging.getLogger("maillido.requests")


class RequestLogMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        request_id = str(uuid.uuid4())
        response = self.get_response(request)
        response["X-Request-ID"] = request_id
        response["Cache-Control"] = "no-store"
        response["X-Frame-Options"] = "DENY"
        # Allowlist fields: no URL, IP, user, query, body, headers or exception string.
        logger.info(
            json.dumps(
                {"request_id": request_id, "method": request.method, "status": response.status_code}
            )
        )
        return response
