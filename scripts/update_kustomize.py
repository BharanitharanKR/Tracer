"""
Updates the Kustomize template with a new Tracer Docker image version.

Usage:
    python scripts/update_kustomize.py <new_tracer_version>

Example:
    python scripts/update_kustomize.py 13.0.0
"""

import argparse
import re
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
KUSTOMIZE_PATH = REPO_ROOT / "kustomize" / "base" / "tracer.yaml"


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Update the Kustomize template with a new Tracer Docker image version.",
    )
    parser.add_argument(
        "version",
        help="New Tracer version (e.g. 13.0.0)",
    )
    args = parser.parse_args()

    if not re.match(r"^\d+\.\d+\.\d+$", args.version):
        parser.error(f"Invalid version format: {args.version!r} (expected MAJOR.MINOR.PATCH)")

    text = KUSTOMIZE_PATH.read_text()
    updated = re.sub(
        r"tracer/tracer:version-\S+",
        f"tracer/tracer:version-{args.version}",
        text,
    )
    KUSTOMIZE_PATH.write_text(updated)
    print(f"Updated {KUSTOMIZE_PATH}")


if __name__ == "__main__":
    main()
