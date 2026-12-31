"""Compare two Foundation runs downloaded with gh run download.

Each directory must contain tests-backend/pytest.xml and
tests-public-service/pytest.xml, or the two original artifact ZIPs.
New test cases are welcome. Removed or renamed cases need review.
"""

import argparse
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
from zipfile import BadZipFile, ZipFile


REQUIRED = {
    "backend": {
        "test_access", "test_identity", "test_identity_concurrency", "test_drafts",
        "test_contacts", "test_directory_boundary", "test_directory_legacy",
        "test_directory_ownership", "test_directory_exports", "test_directory_read_keys",
        "test_directory_v2", "test_recipient_control", "test_first_contact",
    },
    "public-service": {"test_boundary", "test_control_tls", "test_preferences", "test_tracking"},
}


def read_report(folder, service):
    name = f"tests-{service}"
    path = folder / name / "pytest.xml"
    archive = folder / f"{name}.zip"
    if path.exists() and archive.exists():
        raise ValueError(f"{folder}: ambiguous results for {name}")
    if not archive.exists():
        return path.read_bytes()
    with ZipFile(archive) as source:
        if source.namelist().count("pytest.xml") != 1:
            raise ValueError(f"{archive}: expected one pytest.xml")
        return source.read("pytest.xml")


def cases(xml, service):
    root = ET.fromstring(xml)
    suites = list(root.iter("testsuite"))
    if not suites or any(suite.find("testsuite") is not None for suite in suites):
        raise ValueError("expected flat pytest suites")
    seen = set()
    for suite in suites:
        rows = suite.findall("testcase")
        if not rows or int(suite.get("tests", "-1")) != len(rows):
            raise ValueError("empty or incomplete pytest suite")
        for counter in ("errors", "failures", "skipped"):
            if int(suite.get(counter, "-1")) != 0:
                raise ValueError(f"nonzero or missing {counter} count")
        for row in rows:
            key = row.get("classname", ""), row.get("name", "")
            if not all(part.strip() for part in key) or key in seen:
                raise ValueError(f"empty or duplicate test identifier: {key}")
            if any(row.find(tag) is not None for tag in ("error", "failure", "skipped")):
                raise ValueError(f"unsuccessful test: {key}")
            seen.add(key)
    if len(seen) != sum(1 for _ in root.iter("testcase")):
        raise ValueError("test case outside a suite")
    missing = REQUIRED[service] - {name.split(".")[-1] for name, _ in seen}
    if missing:
        raise ValueError(f"missing F3 modules: {sorted(missing)}")
    return seen


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    parser.add_argument("current", type=Path)
    args = parser.parse_args()
    if args.baseline.resolve() == args.current.resolve():
        parser.error("use separate directories for the two runs")
    success = True
    for service in REQUIRED:
        try:
            before = cases(read_report(args.baseline, service), service)
            after = cases(read_report(args.current, service), service)
        except (OSError, ValueError, ET.ParseError, BadZipFile) as exc:
            print(f"{service}: {exc}", file=sys.stderr)
            success = False
            continue
        removed = before - after
        print(f"{service}: {len(after)} passed, {len(after - before)} new, {len(removed)} missing")
        for module, name in sorted(removed):
            print(f"missing: {module}::{name}", file=sys.stderr)
        success = success and not removed
    return 0 if success else 1


if __name__ == "__main__":
    sys.exit(main())
