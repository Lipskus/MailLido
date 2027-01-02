"""Document plain Django auth endpoints and restrict collection/detail methods."""


def preprocess(endpoints):
    result = []
    for path, regex, method, callback in endpoints:
        if "/security/sessions/" in path:
            if ("{" in path and method != "DELETE") or ("{" not in path and method != "GET"):
                continue
        if "/team/invitations/" in path:
            if ("{" in path and method != "DELETE") or (
                "{" not in path and method not in {"GET", "POST"}
            ):
                continue
        if path.endswith("/team/") and method != "GET":
            continue
        if "/api/v1/team/{" in path and method != "PATCH":
            continue
        result.append((path, regex, method, callback))
    return result


def auth_contract(result, generator, request, public):
    token = {
        "type": "object",
        "required": ["csrfToken"],
        "properties": {"csrfToken": {"type": "string"}},
    }
    for route, method, operation in [
        ("csrf", "get", "auth_csrf"),
        ("login", "post", "auth_login"),
        ("logout", "post", "auth_logout"),
        ("recovery", "post", "auth_recovery"),
        ("recovery/confirm", "post", "auth_recovery_confirm"),
    ]:
        entry = {
            "operationId": operation,
            "tags": ["auth"],
            "security": [],
            "responses": {
                "200": {
                    "description": "Success",
                    "content": {
                        "application/json": {
                            "schema": token
                            if route in {"csrf", "login"}
                            else {"type": "object", "properties": {"status": {"type": "string"}}}
                        }
                    },
                },
                "403": {"description": "CSRF or authorization rejected"},
            },
        }
        if route == "login":
            entry["requestBody"] = {
                "required": True,
                "content": {
                    "application/json": {
                        "schema": {
                            "type": "object",
                            "required": ["username", "password"],
                            "properties": {
                                "username": {"type": "string"},
                                "password": {"type": "string", "writeOnly": True},
                            },
                        }
                    }
                },
            }
            entry["responses"].update(
                {
                    "401": {"description": "Invalid credentials"},
                    "429": {"description": "Rate limited"},
                    "503": {"description": "Authentication temporarily unavailable"},
                }
            )
        if route.startswith("recovery"):
            confirm = route.endswith("confirm")
            fields = ["uid", "token", "password", "repeat"] if confirm else ["email"]
            entry["requestBody"] = {
                "required": True,
                "content": {
                    "application/json": {
                        "schema": {
                            "type": "object",
                            "required": fields,
                            "properties": {
                                key: {"type": "string", "writeOnly": True} for key in fields
                            },
                        }
                    }
                },
            }
            responses = entry["responses"]
            responses["400"] = {"description": "Invalid request or link"}
            if confirm:
                responses["422"] = {"description": "Password rejected"}
                responses["429"] = {"description": "Rate limited"}
            else:
                responses["202"] = {**responses["200"], "description": "Request received"}
        if method == "post":
            entry["parameters"] = [
                {
                    "in": "header",
                    "name": "X-CSRFToken",
                    "required": True,
                    "schema": {"type": "string"},
                }
            ]
        result["paths"][f"/api/v1/auth/{route}/"] = {method: entry}
    result["components"]["securitySchemes"]["summaryBearer"] = {"type": "http", "scheme": "bearer"}
    result["paths"]["/api/v1/summary/"] = {
        "get": {
            "operationId": "summary_read",
            "tags": ["summary"],
            "security": [{"summaryBearer": []}],
            "responses": {
                "200": {
                    "description": "Scoped counts",
                    "content": {
                        "application/json": {
                            "schema": {
                                "type": "object",
                                "properties": {
                                    "deals": {"type": "integer"},
                                    "contacts": {"type": "integer"},
                                },
                            }
                        }
                    },
                },
                "401": {"description": "Invalid or expired key"},
            },
        }
    }
    return result
