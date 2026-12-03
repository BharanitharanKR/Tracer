"""Create a complete Tracer SQLite fixture from TRAIL rows.

Run this script with ``uv run`` from the repository root to use Tracer from the current
checkout. The script checkpoints the write-ahead log before moving the database to
``--output``.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path
from typing import Any, Callable

LOADER = Path(__file__).resolve().parents[5] / "scripts" / "load_patronus_trail.py"


def free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def graphql(base: str, query: str) -> Any:
    request = urllib.request.Request(
        base + "/graphql",
        data=json.dumps({"query": query}).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=10) as response:
        payload = json.load(response)
    if payload.get("errors"):
        raise RuntimeError(payload["errors"])
    return payload["data"]


def healthy(base: str) -> bool:
    try:
        with urllib.request.urlopen(base + "/healthz", timeout=3) as response:
            return bool(response.status == 200)
    except Exception:
        return False


def project_state(base: str, name: str) -> dict[str, Any] | None:
    data = graphql(
        base,
        "{ projects(first: 100) { edges { node { name traceCount "
        "costSummary { total { cost } } } } } }",
    )
    for edge in data["projects"]["edges"]:
        if edge["node"]["name"] == name:
            return dict(edge["node"])
    return None


def wait_for(predicate: Callable[[], bool], *, timeout: float, what: str) -> None:
    deadline = time.monotonic() + timeout
    while True:
        try:
            if predicate():
                return
        except Exception:
            pass
        if time.monotonic() >= deadline:
            raise TimeoutError(what)
        time.sleep(1)


def seed(rows_path: Path, output: Path, project: str) -> dict[str, Any]:
    rows = json.loads(rows_path.read_text())
    expected_traces = len({json.loads(row["trace"])["trace_id"] for row in rows})
    port, grpc_port = free_port(), free_port()
    base = f"http://127.0.0.1:{port}"
    with tempfile.TemporaryDirectory(prefix="tracer-trail-seed-") as scratch:
        database = Path(scratch) / "tracer.db"
        env = {
            **os.environ,
            "TRACER_WORKING_DIR": scratch,
            "TRACER_SQL_DATABASE_URL": f"sqlite:///{database}",
            "TRACER_PORT": str(port),
            "TRACER_GRPC_PORT": str(grpc_port),
            "TRACER_TELEMETRY_ENABLED": "false",
            "TRACER_DISABLE_AGENT_ASSISTANT": "true",
            "TRACER_ALLOWED_SANDBOX_PROVIDERS": "MONTY",
        }
        log_path = Path(scratch) / "tracer.log"
        with open(log_path, "w") as log:
            server = subprocess.Popen(
                ["tracer", "serve", "--no-ui"], env=env, stdout=log, stderr=subprocess.STDOUT
            )
            try:
                wait_for(lambda: healthy(base), timeout=120, what="Tracer did not become healthy")
                subprocess.run(
                    [
                        "uv",
                        "run",
                        "--script",
                        str(LOADER),
                        "--source",
                        "gaia",
                        "--input",
                        str(rows_path),
                        "--project",
                        project,
                        "--no-regenerate-ids",
                        "--no-shift-to-now",
                        "--scores-on-trace",
                    ],
                    check=True,
                    # Remove inherited Tracer settings so the loader sends every row to
                    # this server.
                    env={
                        **{k: v for k, v in os.environ.items() if not k.startswith("TRACER_")},
                        "TRACER_COLLECTOR_ENDPOINT": base,
                    },
                )

                def seeded() -> bool:
                    state = project_state(base, project)
                    if state is None or state["traceCount"] != expected_traces:
                        return False
                    cost = (state.get("costSummary") or {}).get("total") or {}
                    return bool(cost.get("cost"))

                wait_for(seeded, timeout=300, what="Seeded traces or costs did not appear")
                summary = {"project": project, **(project_state(base, project) or {})}
            except BaseException:
                server.terminate()
                server.wait(timeout=60)
                print(log_path.read_text()[-4000:], file=sys.stderr)
                raise
            server.terminate()
            try:
                server.wait(timeout=60)
            except subprocess.TimeoutExpired:
                server.kill()
        with sqlite3.connect(database) as connection:
            connection.execute("PRAGMA wal_checkpoint(TRUNCATE)")
        for sidecar in (database.with_suffix(".db-wal"), database.with_suffix(".db-shm")):
            sidecar.unlink(missing_ok=True)
        output.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(database), output)
    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rows", type=Path, required=True, help="the downloaded TRAIL rows")
    parser.add_argument("--output", type=Path, required=True, help="where to write tracer.db")
    parser.add_argument("--project", default="research-assistant")
    args = parser.parse_args()
    summary = seed(args.rows, args.output, args.project)
    args.output.with_name("summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(json.dumps(summary))


if __name__ == "__main__":
    main()
