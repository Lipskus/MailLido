"""Collect installed dependency notices without contacting registries.

Includes build dependencies when run in a development environment. Missing notice
files remain explicit review items; license metadata is not substituted for text.
"""
import argparse
import importlib.metadata
import json
from pathlib import Path


def license_name(path):
    return path.name.lower().startswith(("license", "licence", "copying", "notice", "ofl"))


def read_notice(path):
    if path.is_file() and path.stat().st_size <= 1024 * 1024:
        return path.read_text(errors="replace")
    return None


def collect_python():
    rows=[]
    for dist in importlib.metadata.distributions():
        notices={}
        for name in dist.files or []:
            if license_name(Path(name)):
                text=read_notice(Path(dist.locate_file(name)))
                if text: notices[str(name)]=text
        rows.append({"name":dist.metadata["Name"],"version":dist.version,
                     "license":dist.metadata.get("License-Expression") or dist.metadata.get("License") or "review-required",
                     "notices":notices,"notice_review_required":not bool(notices)})
    return sorted(rows,key=lambda row:row["name"].casefold())


def collect_node(root):
    root=Path(root).resolve()
    rows=[]
    for metadata in sorted(root.rglob("package.json")):
        if metadata.is_symlink() or not metadata.resolve().is_relative_to(root):continue
        # Only installed package roots, not fixtures/examples containing package.json.
        parent=metadata.parent
        if parent.parent.name!="node_modules" and not (parent.parent.name.startswith("@") and parent.parent.parent.name=="node_modules"):continue
        package=json.loads(metadata.read_text())
        notices={}
        for path in parent.iterdir():
            if license_name(path) and path.resolve().is_relative_to(root):
                text=read_notice(path)
                if text:notices[path.name]=text
        rows.append({"name":package.get("name",parent.name),"version":package.get("version","unknown"),
                     "license":package.get("license","review-required"),"notices":notices,
                     "notice_review_required":not bool(notices)})
    return rows


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--node-root",type=Path)
    parser.add_argument("--output",type=Path)
    parser.add_argument("--node-only",action="store_true")
    args=parser.parse_args()
    payload={"schema_version":1,"python":[] if args.node_only else collect_python(),"node":collect_node(args.node_root) if args.node_root else []}
    value=json.dumps(payload,ensure_ascii=False,indent=2)+"\n"
    if args.output:
        args.output.parent.mkdir(parents=True,exist_ok=True)
        args.output.write_text(value)
    else:print(value,end="")


if __name__=="__main__":main()
