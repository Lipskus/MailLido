"""Called only by the manually dispatched, exact-tag release workflow."""
import json
import os
from pathlib import Path

from releases import validate_release

images={}
for role in ("core","public","web","certificates"):
    images.update(json.loads(Path(f"image-digests/{role}.json").read_text()))
manifest={"schema_version":1,"version":os.environ["GITHUB_REF_NAME"].removeprefix("v"),"source_sha":os.environ["GITHUB_SHA"],"platforms":["linux/amd64"],"images":images,"configuration_schema":1,"protocol":{"current":1,"accepts":[1]},"minimum_updater":"0.1.0","migration_order":["public","core"],"rollback":"restore-required"}
validate_release(manifest)
Path("release.json").write_text(json.dumps(manifest,indent=2)+"\n")
