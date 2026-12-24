from rest_framework.views import exception_handler as default_handler


def exception_handler(exc, context):
    response = default_handler(exc, context)
    if response is not None:
        response.data = {
            "error": {
                "code": getattr(exc, "default_code", "request_failed"),
                "details": response.data,
            }
        }
    return response
