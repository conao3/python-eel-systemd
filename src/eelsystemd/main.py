import os
import subprocess
from pathlib import Path
from typing import TypedDict

import eel

SYSTEMCTL_TIMEOUT = 5


class Unit(TypedDict):
    unit: str
    load: str
    active: str
    sub: str
    description: str


@eel.expose
def hello(msg: str) -> None:
    print(f"Hello from Python.  {msg=}")


def parse_units(output: str) -> list[Unit]:
    """Parse the headerless, unadorned list-units table."""
    units: list[Unit] = []
    # str.splitlines() also breaks on characters that a description can contain.
    for line in output.split("\n"):
        fields = line.split(maxsplit=4)
        if not fields:
            continue
        if len(fields) < 4:
            raise RuntimeError("systemctl returned an unrecognized unit listing.")
        unit, load, active, sub, *description = fields
        units.append(
            {
                "unit": unit,
                "load": load,
                "active": active,
                "sub": sub,
                "description": description[0] if description else "",
            }
        )
    return units


@eel.expose
def py_systemctl() -> list[Unit]:
    try:
        proc = subprocess.run(
            [
                "systemctl",
                "--no-pager",
                "--no-legend",
                "--plain",
                "--full",
                "list-units",
            ],
            check=True,
            capture_output=True,
            env={**os.environ, "LC_ALL": "C", "SYSTEMD_COLORS": "0"},
            timeout=SYSTEMCTL_TIMEOUT,
        )
    except FileNotFoundError as exc:
        raise RuntimeError("systemctl was not found. Is systemd installed?") from exc
    except subprocess.TimeoutExpired as exc:
        raise RuntimeError("systemctl took too long to respond.") from exc
    except (subprocess.CalledProcessError, OSError) as exc:
        raise RuntimeError(
            "Could not read units from the systemd system manager."
        ) from exc
    # Decode here because subprocess text mode turns carriage returns into newlines.
    return parse_units(proc.stdout.decode("utf-8", errors="replace"))


def run() -> None:
    web_root = Path(__file__).resolve().parent / "web" / "dist"
    if not (web_root / "index.html").is_file():
        raise SystemExit(
            "Frontend build not found. Run 'yarn build' in src/eelsystemd/web first."
        )
    eel.init(str(web_root))
    eel.start("index.html", size=(1500, 931), port=8088)
