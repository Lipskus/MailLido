from config.test_settings import *  # noqa: F403

ROOT_URLCONF = "directory.urls"
SPECTACULAR_SETTINGS = {**SPECTACULAR_SETTINGS, "VERSION": "2.0.0", "POSTPROCESSING_HOOKS": []}  # noqa: F405
