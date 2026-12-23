"""Tests for yearly release notes rollover.

Run from the repo root:
    python3 -m unittest discover -s .github/scripts/tests
"""

import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from rollover_release_notes import (  # noqa: E402
    MT_MONTH_RE,
    ST_WEEK_RE,
    render_page,
    split_page,
    wait_for_january_notes,
)

ST_PAGE = """---
title: live
---

Intro.

## January 7, 2026

January notes.

## December 24, 2025

December notes.

## December 3, 2025

Older December notes.
"""

MT_PAGE = """---
title: live
---

Intro.

## December 2026

December notes.

## November 2026

November notes.

## January 2026

January notes.
"""

SIDEBAR = (
    '"docs/dbt-versions/dbt-platform-release-notes-gen",\n'
    '"docs/dbt-versions/2025-single-tenant-release-notes",\n'
    '"docs/dbt-versions/compatible-track-changelog",\n'
    '"docs/dbt-versions/2025-release-notes",\n'
)


def write_fixture(root: Path, st_text: str = ST_PAGE, mt_text: str = MT_PAGE) -> None:
    st = root / "website/docs/docs/dbt-versions/dbt-platform-release-notes-gen.md"
    mt = root / "website/docs/docs/dbt-versions/release-notes.md"
    sidebar = root / "website/sidebars.js"
    st.parent.mkdir(parents=True)
    st.write_text(st_text, encoding="utf-8")
    mt.write_text(mt_text, encoding="utf-8")
    sidebar.write_text(SIDEBAR, encoding="utf-8")


def run_main(args: list[str]) -> int:
    from rollover_release_notes import main

    argv = sys.argv
    sys.argv = ["rollover_release_notes.py", *args]
    try:
        return main()
    finally:
        sys.argv = argv


class RolloverReleaseNotesTest(unittest.TestCase):
    def test_split_single_tenant_weeks(self):
        page = split_page(ST_PAGE, ST_WEEK_RE)
        self.assertEqual(
            [section.heading for section in page.sections],
            [
                "## January 7, 2026",
                "## December 24, 2025",
                "## December 3, 2025",
            ],
        )
        self.assertIn("Intro.", page.preamble)

    def test_january_waits_for_january_notes(self):
        self.assertTrue(wait_for_january_notes(2026, date(2027, 1, 7), False))
        self.assertFalse(wait_for_january_notes(2026, date(2027, 2, 1), False))

    def test_render_keeps_preamble(self):
        page = split_page(ST_PAGE, ST_WEEK_RE)
        rendered = render_page(page.preamble, page.sections[:1])
        self.assertTrue(rendered.startswith("---\n"))
        self.assertIn("## January 7, 2026", rendered)
        self.assertNotIn("## December 24, 2025", rendered)


class RolloverApplyTest(unittest.TestCase):
    def test_dry_run_does_not_write(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_fixture(root)
            result = run_main(
                [
                    "--repo-root",
                    str(root),
                    "--archive-year",
                    "2025",
                    "--today",
                    "2026-12-23",
                    "--st-only",
                    "--force",
                ]
            )
            self.assertEqual(result, 0)
            st = root / "website/docs/docs/dbt-versions/dbt-platform-release-notes-gen.md"
            self.assertEqual(st.read_text(encoding="utf-8"), ST_PAGE)
            self.assertFalse(
                (root / "website/docs/docs/dbt-versions/2025-single-tenant-release-notes.md").exists()
            )

    def test_current_year_is_refused(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_fixture(root)
            result = run_main(
                [
                    "--repo-root",
                    str(root),
                    "--archive-year",
                    "2026",
                    "--today",
                    "2026-12-23",
                ]
            )
            self.assertEqual(result, 2)

    def test_january_waits_until_a_page_has_january_notes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_fixture(
                root,
                st_text="""---
title: live
---

Intro.

## December 23, 2026

December week.

## January 7, 2026

January week.
""",
            )
            result = run_main(
                [
                    "--repo-root",
                    str(root),
                    "--archive-year",
                    "2026",
                    "--today",
                    "2027-01-07",
                    "--apply",
                ]
            )
            self.assertEqual(result, 0)
            st_live = (
                root / "website/docs/docs/dbt-versions/dbt-platform-release-notes-gen.md"
            ).read_text(encoding="utf-8")
            mt_live = (
                root / "website/docs/docs/dbt-versions/release-notes.md"
            ).read_text(encoding="utf-8")
            self.assertIn("## January 7, 2026", st_live)
            self.assertIn("## November 2026", mt_live)
            self.assertFalse(
                (root / "website/docs/docs/dbt-versions/2026-single-tenant-release-notes.md").exists()
            )
            self.assertFalse(
                (root / "website/docs/docs/dbt-versions/2026-release-notes.md").exists()
            )

    def test_january_moves_each_page_when_that_page_has_january_notes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_fixture(
                root,
                st_text="""---
title: live
---

Intro.

## January 6, 2027

January week.

## December 23, 2026

December week.

## January 7, 2026

January week.
""",
                mt_text="""---
title: live
---

Intro.

## January 2027

Hand-written January notes.

## December 2026

December notes.

## November 2026

November notes.

## January 2026

January notes.
""",
            )
            result = run_main(
                [
                    "--repo-root",
                    str(root),
                    "--archive-year",
                    "2026",
                    "--today",
                    "2027-01-07",
                    "--apply",
                ]
            )
            self.assertEqual(result, 0)
            st_live = (
                root / "website/docs/docs/dbt-versions/dbt-platform-release-notes-gen.md"
            ).read_text(encoding="utf-8")
            mt_live = (
                root / "website/docs/docs/dbt-versions/release-notes.md"
            ).read_text(encoding="utf-8")
            st_year = (
                root / "website/docs/docs/dbt-versions/2026-single-tenant-release-notes.md"
            ).read_text(encoding="utf-8")
            mt_year = (
                root / "website/docs/docs/dbt-versions/2026-release-notes.md"
            ).read_text(encoding="utf-8")
            sidebar = (root / "website/sidebars.js").read_text(encoding="utf-8")

            self.assertIn("## January 6, 2027", st_live)
            self.assertNotIn("## December 23, 2026", st_live)
            self.assertNotIn("## January 7, 2026", st_live)
            self.assertIn("## December 23, 2026", st_year)
            self.assertIn("## January 7, 2026", st_year)

            self.assertIn("## January 2027", mt_live)
            self.assertIn("Hand-written January notes.", mt_live)
            self.assertNotIn("**Coming soon!**", mt_live)
            self.assertNotIn("## December 2026", mt_live)
            self.assertNotIn("## November 2026", mt_live)
            self.assertNotIn("archived [here](/docs/dbt-versions/2026-release-notes)", mt_live)
            self.assertIn("## December 2026", mt_year)
            self.assertIn("## November 2026", mt_year)
            self.assertIn("## January 2026", mt_year)

            self.assertIn('"docs/dbt-versions/2026-single-tenant-release-notes"', sidebar)
            self.assertIn('"docs/dbt-versions/2026-release-notes"', sidebar)
            self.assertLess(
                sidebar.index("2026-single-tenant-release-notes"),
                sidebar.index("2025-single-tenant-release-notes"),
            )
            self.assertLess(
                sidebar.index("2026-release-notes"),
                sidebar.index("2025-release-notes"),
            )

    def test_january_moves_single_tenant_without_waiting_for_multi_tenant(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_fixture(
                root,
                st_text="""---
title: live
---

Intro.

## January 6, 2027

January week.

## December 23, 2026

December week.

## January 7, 2026

January week.
""",
            )
            result = run_main(
                [
                    "--repo-root",
                    str(root),
                    "--archive-year",
                    "2026",
                    "--today",
                    "2027-01-06",
                    "--apply",
                ]
            )
            self.assertEqual(result, 0)
            st_live = (
                root / "website/docs/docs/dbt-versions/dbt-platform-release-notes-gen.md"
            ).read_text(encoding="utf-8")
            mt_live = (
                root / "website/docs/docs/dbt-versions/release-notes.md"
            ).read_text(encoding="utf-8")
            sidebar = (root / "website/sidebars.js").read_text(encoding="utf-8")

            self.assertIn("## January 6, 2027", st_live)
            self.assertNotIn("## December 23, 2026", st_live)
            self.assertNotIn("## January 7, 2026", st_live)
            self.assertTrue(
                (root / "website/docs/docs/dbt-versions/2026-single-tenant-release-notes.md").exists()
            )
            self.assertIn("## November 2026", mt_live)
            self.assertFalse(
                (root / "website/docs/docs/dbt-versions/2026-release-notes.md").exists()
            )
            self.assertIn('"docs/dbt-versions/2026-single-tenant-release-notes"', sidebar)
            self.assertNotIn('"docs/dbt-versions/2026-release-notes"', sidebar)

    def test_february_removes_leftover_december_from_live_page(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_fixture(
                root,
                mt_text="""---
title: live
---

Intro.

## January 2027

January notes.

## December 2026

December notes.

The remainder of the 2026 release notes have been archived [here](/docs/dbt-versions/2026-release-notes).
""",
            )
            year_page = root / "website/docs/docs/dbt-versions/2026-release-notes.md"
            year_page.write_text(
                """---
title: 2026
---

## December 2026

December notes.

## November 2026

November notes.
""",
                encoding="utf-8",
            )
            result = run_main(
                [
                    "--repo-root",
                    str(root),
                    "--archive-year",
                    "2026",
                    "--today",
                    "2027-02-01",
                    "--mt-only",
                    "--apply",
                ]
            )
            self.assertEqual(result, 0)
            mt_live = (
                root / "website/docs/docs/dbt-versions/release-notes.md"
            ).read_text(encoding="utf-8")
            self.assertIn("## January 2027", mt_live)
            self.assertNotIn("## December 2026", mt_live)
            self.assertNotIn("have been archived", mt_live)

    def test_february_keeps_december_if_new_year_has_no_notes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_fixture(root)
            result = run_main(
                [
                    "--repo-root",
                    str(root),
                    "--archive-year",
                    "2026",
                    "--today",
                    "2027-02-01",
                    "--mt-only",
                    "--apply",
                ]
            )
            self.assertEqual(result, 0)
            mt_live = (
                root / "website/docs/docs/dbt-versions/release-notes.md"
            ).read_text(encoding="utf-8")
            self.assertIn("## December 2026", mt_live)
            self.assertNotIn("## November 2026", mt_live)

    def test_unparsed_heading_stops(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_fixture(
                root,
                mt_text="""---
title: live
---

Intro.

## January 2027

January notes.

## December 2026 {#dec}

December notes.
""",
            )
            result = run_main(
                [
                    "--repo-root",
                    str(root),
                    "--today",
                    "2026-12-23",
                    "--mt-only",
                ]
            )
            self.assertEqual(result, 2)
            mt_live = (
                root / "website/docs/docs/dbt-versions/release-notes.md"
            ).read_text(encoding="utf-8")
            self.assertIn("## December 2026 {#dec}", mt_live)

    def test_late_notes_merge_onto_existing_year_heading(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_fixture(
                root,
                mt_text="""---
title: live
---

Intro.

## January 2027

January notes.

## December 2026

December notes.

- **Fix:** Late December bullet.
""",
            )
            year_page = root / "website/docs/docs/dbt-versions/2026-release-notes.md"
            year_page.write_text(
                """---
title: 2026
---

## December 2026

December notes.
""",
                encoding="utf-8",
            )
            result = run_main(
                [
                    "--repo-root",
                    str(root),
                    "--today",
                    "2027-02-01",
                    "--mt-only",
                    "--apply",
                ]
            )
            self.assertEqual(result, 0)
            mt_live = (
                root / "website/docs/docs/dbt-versions/release-notes.md"
            ).read_text(encoding="utf-8")
            year_text = year_page.read_text(encoding="utf-8")
            self.assertNotIn("## December 2026", mt_live)
            self.assertIn("December notes.", year_text)
            self.assertIn("- **Fix:** Late December bullet.", year_text)

    def test_january_headings_in_december_move_the_previous_year(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_fixture(
                root,
                st_text="""---
title: live
---

Intro.

## January 6, 2027

January week.

## December 23, 2026

December week.
""",
                mt_text="""---
title: live
---

Intro.

## January 2027

January notes.

## December 2026

December notes.
""",
            )
            result = run_main(
                [
                    "--repo-root",
                    str(root),
                    "--today",
                    "2026-12-23",
                    "--apply",
                ]
            )
            self.assertEqual(result, 0)
            st_live = (
                root / "website/docs/docs/dbt-versions/dbt-platform-release-notes-gen.md"
            ).read_text(encoding="utf-8")
            mt_live = (
                root / "website/docs/docs/dbt-versions/release-notes.md"
            ).read_text(encoding="utf-8")
            self.assertIn("## January 6, 2027", st_live)
            self.assertNotIn("## December 23, 2026", st_live)
            self.assertIn("## January 2027", mt_live)
            self.assertNotIn("## December 2026", mt_live)
            self.assertTrue(
                (root / "website/docs/docs/dbt-versions/2026-single-tenant-release-notes.md").exists()
            )
            self.assertTrue(
                (root / "website/docs/docs/dbt-versions/2026-release-notes.md").exists()
            )


if __name__ == "__main__":
    unittest.main()
