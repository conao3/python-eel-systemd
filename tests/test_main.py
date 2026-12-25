import os
import shlex
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from eelsystemd import main

FIXTURE = Path(__file__).with_name("fixtures") / "list-units.txt"


class ParseTests(unittest.TestCase):
    def test_preserves_rows_and_all_display_columns(self):
        rows = main.parse_units(FIXTURE.read_text(encoding="utf-8"))
        self.assertEqual(len(rows), 4)
        self.assertEqual(
            rows[0],
            {
                "unit": "alpha.service",
                "load": "loaded",
                "active": "active",
                "sub": "running",
                "description": "Alpha background  service",
            },
        )
        self.assertEqual(rows[1]["description"], "監視サービス")
        self.assertEqual(rows[2]["unit"], r"minified\x2dunit.socket")
        self.assertEqual(rows[2]["description"], "")
        self.assertEqual(rows[3]["unit"], "transient.timer")

    def test_empty_listing(self):
        self.assertEqual(main.parse_units("\n \n"), [])

    def test_malformed_output_is_not_silently_shown(self):
        with self.assertRaisesRegex(RuntimeError, "unrecognized unit listing"):
            main.parse_units("service malformed\n")

    def test_only_a_newline_ends_a_row(self):
        for separator in "\r\x0b\x0c\x1c\x1d\x1e\x85\u2028\u2029":
            with self.subTest(separator=separator):
                description = f"Alpha {separator}b c d e f"
                rows = main.parse_units(
                    f"alpha.service loaded active running {description}\n"
                )
                self.assertEqual([row["description"] for row in rows], [description])


class SystemctlTests(unittest.TestCase):
    def test_real_subprocess_uses_a_fixed_read_only_command(self):
        with tempfile.TemporaryDirectory() as directory:
            command = Path(directory) / "systemctl"
            output = shlex.quote(FIXTURE.read_text(encoding="utf-8"))
            command.write_text(
                "#!/bin/sh\n"
                'test "$*" = "--no-pager --no-legend --plain --full list-units" || exit 9\n'
                'test "$LC_ALL" = C || exit 10\n'
                f"printf %s {output}\n",
                encoding="utf-8",
            )
            command.chmod(0o700)
            with patch.dict(os.environ, {"PATH": directory, "LC_ALL": "ja_JP.UTF-8"}):
                rows = main.py_systemctl()
            self.assertEqual(
                rows, main.parse_units(FIXTURE.read_text(encoding="utf-8"))
            )

    def test_inherited_color_setting_does_not_reach_systemctl(self):
        with tempfile.TemporaryDirectory() as directory:
            command = Path(directory) / "systemctl"
            command.write_text(
                "#!/bin/sh\n"
                'test "$SYSTEMD_COLORS" = 0 || exit 9\n'
                'printf "a.service loaded active running A\\n"\n',
                encoding="utf-8",
            )
            command.chmod(0o700)
            with patch.dict(os.environ, {"PATH": directory, "SYSTEMD_COLORS": "1"}):
                rows = main.py_systemctl()
        self.assertEqual(rows[0]["unit"], "a.service")

    def test_subprocess_output_keeps_carriage_returns_and_replaces_invalid_utf8(self):
        with tempfile.TemporaryDirectory() as directory:
            command = Path(directory) / "systemctl"
            command.write_text(
                "#!/bin/sh\n"
                'printf "a.service loaded active running A\\rb c d e \\377\\n"\n',
                encoding="utf-8",
            )
            command.chmod(0o700)
            with patch.dict(os.environ, {"PATH": directory}):
                rows = main.py_systemctl()
        self.assertEqual([row["description"] for row in rows], ["A\rb c d e \ufffd"])

    def test_missing_systemctl_is_reported(self):
        with (
            tempfile.TemporaryDirectory() as directory,
            patch.dict(os.environ, {"PATH": directory}),
            self.assertRaisesRegex(RuntimeError, "systemctl was not found"),
        ):
            main.py_systemctl()

    def test_query_failure_is_reported(self):
        error = subprocess.CalledProcessError(1, ["systemctl"])
        with (
            patch.object(main.subprocess, "run", side_effect=error),
            self.assertRaisesRegex(RuntimeError, "systemd system manager"),
        ):
            main.py_systemctl()

    def test_query_timeout_is_bounded_and_reported(self):
        error = subprocess.TimeoutExpired(["systemctl"], main.SYSTEMCTL_TIMEOUT)
        with (
            patch.object(main.subprocess, "run", side_effect=error) as run,
            self.assertRaisesRegex(RuntimeError, "too long"),
        ):
            main.py_systemctl()
        self.assertEqual(run.call_args.kwargs["timeout"], main.SYSTEMCTL_TIMEOUT)


class EntryPointTests(unittest.TestCase):
    def test_start_finds_built_assets_relative_to_the_module(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            dist = path / "web" / "dist"
            dist.mkdir(parents=True)
            (dist / "index.html").write_text("<title>Fixture</title>", encoding="utf-8")
            with (
                patch.object(main, "__file__", str(path / "main.py")),
                patch.object(main.eel, "init") as init,
                patch.object(main.eel, "start") as start,
            ):
                main.run()
            init.assert_called_once_with(str(dist))
            start.assert_called_once_with("index.html", size=(1500, 931), port=8088)

    def test_missing_build_exits_before_launching_eel(self):
        with (
            tempfile.TemporaryDirectory() as directory,
            patch.object(main, "__file__", str(Path(directory) / "main.py")),
            patch.object(main.eel, "init") as init,
            patch.object(main.eel, "start") as start,
            self.assertRaisesRegex(SystemExit, "yarn build"),
        ):
            main.run()
        init.assert_not_called()
        start.assert_not_called()
