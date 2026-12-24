import pytest


@pytest.fixture(autouse=True)
def isolated_attachment_storage(settings, tmp_path):
    settings.MEDIA_ROOT = tmp_path / "attachments"
