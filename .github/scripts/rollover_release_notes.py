#!/usr/bin/env python3
"""Move older release notes onto a year page.

The live pages keep the undated filenames:
  website/docs/docs/dbt-versions/dbt-platform-release-notes-gen.md
  website/docs/docs/dbt-versions/release-notes.md

Each live page moves on its own when a pull request adds that page's first
January notes. Last year's notes, including December, go to a year page and
leave the live page. If January notes are not on that page yet, the script
waits so the live page is not empty. After January, leftover December notes
leave the live page once the new year has notes.

Dry-run is the default. Pass --apply to write files.
"""

from __future__ import annotations

import argparse
import re
import sys
from dataclasses import dataclass
from datetime import date
from pathlib import Path

ST_WEEK_RE = re.compile(r"^##\s+([A-Za-z]+)\s+\d{1,2},\s+(\d{4})\s*$")
MT_MONTH_RE = re.compile(r"^##\s+([A-Za-z]+)\s+(\d{4})\s*$")
ARCHIVE_SENTENCE_RE = re.compile(
    r"\n*The remainder of the \d{4} release notes have been archived "
    r"\[here\]\(/docs/dbt-versions/\d{4}-release-notes\)\.\n*"
)
MONTHS = {
    "january": 1,
    "february": 2,
    "feb": 2,
    "march": 3,
    "april": 4,
    "may": 5,
    "june": 6,
    "july": 7,
    "august": 8,
    "september": 9,
    "october": 10,
    "november": 11,
    "december": 12,
}

ST_LIVE = Path("website/docs/docs/dbt-versions/dbt-platform-release-notes-gen.md")
MT_LIVE = Path("website/docs/docs/dbt-versions/release-notes.md")
SIDEBAR = Path("website/sidebars.js")


@dataclass
class Section:
    heading: str
    month: int
    year: int
    body: str


@dataclass
class SplitPage:
    preamble: str
    sections: list[Section]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Move older release notes onto a year page."
    )
    parser.add_argument(
        "--repo-root",
        default=".",
        help="Repo root. Defaults to the current directory.",
    )
    parser.add_argument(
        "--archive-year",
        type=int,
        help="Year to move. Defaults from today's date.",
    )
    parser.add_argument(
        "--today",
        help="Override today's date as YYYY-MM-DD. Used by tests.",
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Write files. Without this flag the script only prints a plan.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Allow a year that the date rule would refuse.",
    )
    parser.add_argument(
        "--st-only",
        action="store_true",
        help="Move single-tenant notes only.",
    )
    parser.add_argument(
        "--mt-only",
        action="store_true",
        help="Move multi-tenant notes only.",
    )
    return parser.parse_args()


def parse_today(value: str | None) -> date:
    if not value:
        return date.today()
    return date.fromisoformat(value)


def default_archive_year(today: date) -> int:
    return today.year - 1


def wait_for_january_notes(archive_year: int, today: date, force: bool) -> bool:
    if force:
        return False
    return today.year == archive_year + 1 and today.month == 1


def refuse_reason(archive_year: int, today: date, force: bool) -> str | None:
    if force:
        return None
    if archive_year >= today.year:
        return (
            f"{archive_year} is still the current year. "
            "Wait until January, or pass --force."
        )
    return None


def split_page(text: str, heading_re: re.Pattern[str]) -> SplitPage:
    lines = text.splitlines(keepends=True)
    preamble: list[str] = []
    sections: list[Section] = []
    current_heading: str | None = None
    current_month = 0
    current_year = 0
    current_body: list[str] = []

    def flush() -> None:
        if current_heading is None:
            return
        sections.append(
            Section(
                heading=current_heading,
                month=current_month,
                year=current_year,
                body="".join(current_body),
            )
        )

    for line in lines:
        match = heading_re.match(line.rstrip("\n"))
        if match:
            flush()
            month_name = match.group(1).lower()
            if month_name not in MONTHS:
                raise ValueError(f"Unknown month in heading: {line.strip()}")
            current_heading = line.rstrip("\n")
            current_month = MONTHS[month_name]
            current_year = int(match.group(2))
            current_body = []
            continue
        if current_heading is None:
            preamble.append(line)
        else:
            current_body.append(line)
    flush()
    return SplitPage(preamble="".join(preamble), sections=sections)


def render_page(preamble: str, sections: list[Section]) -> str:
    parts = [preamble]
    if preamble and not preamble.endswith("\n"):
        parts.append("\n")
    for index, section in enumerate(sections):
        parts.append(section.heading + "\n")
        parts.append(section.body)
        if index != len(sections) - 1 and not section.body.endswith("\n"):
            parts.append("\n")
    text = "".join(parts)
    if not text.endswith("\n"):
        text += "\n"
    return text


def year_page_headings(path: Path, heading_re: re.Pattern[str]) -> set[str]:
    if not path.exists():
        return set()
    page = split_page(path.read_text(encoding="utf-8"), heading_re)
    return {section.heading for section in page.sections}


def insert_sidebar_id(sidebar: str, new_id: str, before_ids: list[str], after_ids: list[str]) -> str:
    quoted = f'"{new_id}"'
    if quoted in sidebar:
        return sidebar
    for before_id in before_ids:
        needle = f'"{before_id}"'
        index = sidebar.find(needle)
        if index != -1:
            line_start = sidebar.rfind("\n", 0, index) + 1
            indent = re.match(r"[ \t]*", sidebar[line_start:index]).group(0)
            return sidebar[:line_start] + f"{indent}{quoted},\n" + sidebar[line_start:]
    for after_id in after_ids:
        needle = f'"{after_id}"'
        index = sidebar.find(needle)
        if index != -1:
            line_end = sidebar.find("\n", index)
            if line_end == -1:
                line_end = len(sidebar)
            line_start = sidebar.rfind("\n", 0, index) + 1
            indent = re.match(r"[ \t]*", sidebar[line_start:index]).group(0)
            insert_at = line_end + 1 if line_end < len(sidebar) else line_end
            return sidebar[:insert_at] + f"{indent}{quoted},\n" + sidebar[insert_at:]
    raise ValueError(f"Could not find a sidebar place for {new_id}")


def st_year_path(root: Path, year: int) -> Path:
    return root / f"website/docs/docs/dbt-versions/{year}-single-tenant-release-notes.md"


def mt_year_path(root: Path, year: int) -> Path:
    return root / f"website/docs/docs/dbt-versions/{year}-release-notes.md"


def st_year_frontmatter(year: int) -> str:
    return f"""---
title: "{year} weekly dbt single-tenant release notes"
description: "Release notes for weekly single-tenant updates in {year}."
id: "{year}-single-tenant-release-notes"
sidebar_label: "{year} single-tenant release notes"
pagination_next: null
pagination_prev: null
unlisted: true
availability:
  surface: platform
---

import ReleaseNotesFeedback from '/snippets/_release-notes-feedback.md';

<Constant name="dbt" /> Single-tenant release notes for weekly updates in {year}. Release notes fall into one of these categories:

- **New:** New products and features
- **Enhancement:** Performance improvements and feature enhancements
- **Fix:** Bug and security fixes
- **Behavior change:** A change to existing behavior that doesn't fit into the other categories, such as feature deprecations or changes to default settings

Release notes are grouped by date for single-tenant environments.

<ReleaseNotesFeedback />

<ReleaseNotesFilter layout="weekly" />

"""


def mt_year_frontmatter(year: int) -> str:
    return f"""---
title: "{year} dbt platform release notes"
description: "{year} dbt platform release notes"
id: "{year}-release-notes"
sidebar_label: "{year} release notes"
pagination_next: null
pagination_prev: null
availability:
  surface: platform
  access: free
---

<Constant name="dbt" /> release notes for recent and historical changes. Release notes fall into one of the following categories:

- **New:** New products and features
- **Enhancement:** Performance improvements and feature enhancements
- **Fix:** Bug and security fixes
- **Behavior change:** A change to existing behavior that doesn't fit into the other categories, such as feature deprecations or changes to default settings

Release notes are grouped by month for both multi-tenant and virtual private cloud (VPC) environments.

"""


def archive_sentence(year: int) -> str:
    return (
        f"The remainder of the {year} release notes have been archived "
        f"[here](/docs/dbt-versions/{year}-release-notes).\n"
    )


def strip_archive_sentence(text: str) -> str:
    return ARCHIVE_SENTENCE_RE.sub("\n", text)


def plan_surface(
    live_path: Path,
    year_path: Path,
    heading_re: re.Pattern[str],
    archive_year: int,
    wait_for_january: bool,
) -> tuple[SplitPage, list[Section], list[Section], list[Section]]:
    live = split_page(strip_archive_sentence(live_path.read_text(encoding="utf-8")), heading_re)
    older = [section.heading for section in live.sections if section.year < archive_year]
    if older:
        raise ValueError(
            f"{live_path.name} still has notes older than {archive_year}: "
            + ", ".join(older)
            + ". Move the older year first."
        )

    has_current_year = any(section.year == archive_year + 1 for section in live.sections)
    if wait_for_january and not has_current_year:
        return live, [], list(live.sections), []
    keep_dec = not has_current_year

    year_sections = [section for section in live.sections if section.year == archive_year]
    existing = year_page_headings(year_path, heading_re)
    to_copy = [section for section in year_sections if section.heading not in existing]
    staying = [
        section
        for section in live.sections
        if section.year != archive_year
        or (keep_dec and section.month == 12)
    ]
    leaving_live = [
        section
        for section in live.sections
        if section.year == archive_year and not (keep_dec and section.month == 12)
    ]
    return live, to_copy, staying, leaving_live


def write_year_page(
    year_path: Path,
    heading_re: re.Pattern[str],
    frontmatter: str,
    moving: list[Section],
) -> None:
    if not moving:
        return
    if year_path.exists():
        existing = split_page(year_path.read_text(encoding="utf-8"), heading_re)
        year_path.write_text(
            render_page(existing.preamble, moving + existing.sections),
            encoding="utf-8",
        )
        return
    year_path.write_text(render_page(frontmatter, moving), encoding="utf-8")


def print_plan(
    label: str,
    to_copy: list[Section],
    staying: list[Section],
    leaving_live: list[Section],
    year_path: Path,
) -> None:
    print(f"{label}:")
    if not to_copy and not leaving_live:
        print("  nothing to move")
        return
    print(f"  year page: {year_path}")
    if to_copy:
        print("  copy to the year page:")
        for section in to_copy:
            print(f"    {section.heading}")
    if leaving_live:
        print("  remove from the live page:")
        for section in leaving_live:
            print(f"    {section.heading}")
    print("  leave on the live page:")
    if staying:
        print(f"    {staying[0].heading} through {staying[-1].heading}")
    else:
        print("    no dated sections")


def main() -> int:
    args = parse_args()
    if args.st_only and args.mt_only:
        print("Use only one of --st-only or --mt-only.", file=sys.stderr)
        return 2

    today = parse_today(args.today)
    archive_year = args.archive_year or default_archive_year(today)
    reason = refuse_reason(archive_year, today, args.force)
    if reason:
        print(reason, file=sys.stderr)
        return 2

    wait_for_january = wait_for_january_notes(archive_year, today, args.force)
    root = Path(args.repo_root).resolve()
    do_st = not args.mt_only
    do_mt = not args.st_only

    print(f"Archive year: {archive_year}")
    print(f"Today: {today.isoformat()}")
    print("December leaves the live page once January notes are on that page.")
    print("Mode: apply" if args.apply else "Mode: dry-run")

    sidebar_path = root / SIDEBAR
    sidebar = sidebar_path.read_text(encoding="utf-8")
    st_copy: list[Section] = []
    mt_copy: list[Section] = []
    st_leaving: list[Section] = []
    mt_leaving: list[Section] = []
    st_live = SplitPage(preamble="", sections=[])
    mt_live = SplitPage(preamble="", sections=[])
    st_staying: list[Section] = []
    mt_staying: list[Section] = []

    try:
        if do_st:
            st_live_path = root / ST_LIVE
            st_year = st_year_path(root, archive_year)
            st_live, st_copy, st_staying, st_leaving = plan_surface(
                st_live_path, st_year, ST_WEEK_RE, archive_year, wait_for_january
            )
            if wait_for_january and not any(section.year == today.year for section in st_live.sections):
                print("Single-tenant:")
                print("  waiting for the first January notes")
            else:
                print_plan("Single-tenant", st_copy, st_staying, st_leaving, st_year)
        if do_mt:
            mt_live_path = root / MT_LIVE
            mt_year = mt_year_path(root, archive_year)
            mt_live, mt_copy, mt_staying, mt_leaving = plan_surface(
                mt_live_path, mt_year, MT_MONTH_RE, archive_year, wait_for_january
            )
            if wait_for_january and not any(section.year == today.year for section in mt_live.sections):
                print("Multi-tenant:")
                print("  waiting for the first January notes")
            else:
                print_plan("Multi-tenant", mt_copy, mt_staying, mt_leaving, mt_year)
    except ValueError as error:
        print(str(error), file=sys.stderr)
        return 2

    if not args.apply:
        return 0

    changed = False
    if do_st and (st_copy or st_leaving):
        changed = True
        write_year_page(
            st_year_path(root, archive_year),
            ST_WEEK_RE,
            st_year_frontmatter(archive_year),
            st_copy,
        )
        (root / ST_LIVE).write_text(
            render_page(st_live.preamble, st_staying),
            encoding="utf-8",
        )
        sidebar = insert_sidebar_id(
            sidebar,
            f"docs/dbt-versions/{archive_year}-single-tenant-release-notes",
            before_ids=[
                f"docs/dbt-versions/{archive_year - 1}-single-tenant-release-notes",
            ],
            after_ids=["docs/dbt-versions/dbt-platform-release-notes-gen"],
        )
    if do_mt and (mt_copy or mt_leaving):
        changed = True
        write_year_page(
            mt_year_path(root, archive_year),
            MT_MONTH_RE,
            mt_year_frontmatter(archive_year),
            mt_copy,
        )
        mt_text = render_page(mt_live.preamble, mt_staying)
        if any(section.year == archive_year and section.month == 12 for section in mt_staying):
            if not mt_text.endswith("\n"):
                mt_text += "\n"
            mt_text += "\n" + archive_sentence(archive_year)
        (root / MT_LIVE).write_text(mt_text, encoding="utf-8")
        sidebar = insert_sidebar_id(
            sidebar,
            f"docs/dbt-versions/{archive_year}-release-notes",
            before_ids=[f"docs/dbt-versions/{archive_year - 1}-release-notes"],
            after_ids=["docs/dbt-versions/compatible-track-changelog"],
        )
    if not changed:
        print("No files changed.")
        return 0
    sidebar_path.write_text(sidebar, encoding="utf-8")
    print("Wrote files.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
