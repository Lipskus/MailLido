"""Package only committed operator files, never local secrets or Python caches."""
import argparse
import subprocess
from pathlib import Path


def package_operator(output, repository):
    subprocess.run([
        "git", "-C", str(repository), "archive", "--format=tar.gz",
        f"--output={Path(output).resolve()}", "HEAD",
        "installer", "deploy", "LICENSE", "docs", "assets/brand",
    ], check=True, timeout=60)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("maillido-operator.tar.gz"))
    args = parser.parse_args()
    package_operator(args.output, Path(__file__).resolve().parent.parent)


if __name__ == "__main__":
    main()
