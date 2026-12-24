import json
import logging


class SafeEventFormatter(logging.Formatter):
    """Never serialize arbitrary messages, arguments, URLs or traceback locals."""

    def format(self, record):
        data = {"event": "runtime_log", "logger": record.name, "level": record.levelname}
        if record.exc_info and record.exc_info[0]:
            data["exception_type"] = record.exc_info[0].__name__
        return json.dumps(data)
