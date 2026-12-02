---
title: "Find the Golden Jaffle: Advent of dbt starts today"
description: "Twelve weekday puzzles from December 1 to 16, on what's new in the dbt world, built on dbt v2. One growing dbt project on your laptop, and a very old recipe. Day 1 is open."
slug: advent-of-dbt
image: /img/blog/2026-12-01-advent-of-dbt/golden-jaffle-still.png

authors: [benoit_perigaud]

tags: [dbt tutorials]
hide_table_of_contents: false

date: 2026-12-01
is_featured: true
---

Inspired by [Advent of Code](https://adventofcode.com/), Advent of dbt starts today: one puzzle every weekday, from Tuesday, December 1 to Wednesday, December 16, on what's new in the dbt world, built on dbt v2. [Day 1 is open](https://dbt-labs.github.io/advent-of-dbt/day-01.html).

> Jairko runs data at the Philly Jaffle Shop. One morning, he finds a note from the Old Toastmaster, the shop's founder, hidden in a toastie iron. It names a dbt project nobody ever built, and there is a Golden Jaffle recipe to piece together. Jairko's hands are covered in butter, so it's your turn at the keyboard. Can you find the Golden Jaffle, even if it takes a trip to Marseille?

<figure>
  <video width="80%" controls autoPlay muted loop playsInline poster="/img/blog/2026-12-01-advent-of-dbt/golden-jaffle-still.png">
    <source src="/img/blog/2026-12-01-advent-of-dbt/golden-jaffle.mp4" type="video/mp4" />
  </video>
  <figcaption style={{textAlign: 'center', fontSize: 'small'}}>24 crumbs to find, one Golden Jaffle to toast.</figcaption>
</figure>

<!-- truncate -->

## How does it work?

Every weekday, at about 8am CET (7am GMT, 2am ET, 6pm AEDT), we release the new puzzle of the day on [the Advent of dbt website](https://dbt-labs.github.io/advent-of-dbt/). Each day has 2 parts. Each part ends with a crumb, a number or a word you find by running dbt. There are 24 in all.

You solve the puzzles by running a dbt project on your laptop with DuckDB: no cloud account and no warehouse needed. Each puzzle uses specific features of dbt.

You enter your answers in the Advent of dbt website and know directly if you found the correct solution (nothing is sent anywhere).

Each day might take 15 to 30 min to solve, and you can go back to previous days or skip some days whenever you want. The solution to each day is published with the next day's puzzle.

You need to know a bit of dbt, but day 1 starts with a short tour of the vocabulary. And yes, you can ask an AI agent to solve the puzzles, but you'll learn a lot more if you don't.

## Day 1: The Note in the Toastie Iron

Today, you build the Old Toastmaster's project for the first time, and you see how dbt v2's [static analysis](/reference/resource-configs/static-analysis?version=2) catches a mistake before a single query reaches the database. Two crumbs to find, then the hunt is on.

[Start day 1](https://dbt-labs.github.io/advent-of-dbt/day-01.html), or read the [Start here](https://dbt-labs.github.io/advent-of-dbt/start-here.html) page first.

## What will you learn?

While you follow Jairko on his quest for the Golden Jaffle, the puzzles also walk you through some of the newer (and less known) features in dbt.

Each day covers one feature. After static analysis on day 1, you'll explore the [dbt Information Schema](/docs/build/dbt-information-schema?version=2) to analyze a project, and meet `dbt format` and `dbt lint`, unit tests, column lineage, `dbt check` and dbt-project-evaluator. Later on come the Semantic Layer, dbt Charts, OpenTelemetry, Iceberg catalogs, and more.

## What you need

Each day has its own instructions. To start, make sure you have:

- dbt v2 installed, version 2.0.13 or later ([how to install it](/docs/local/install-dbt?version=2)). Check it with `dbt --version`
- `git` installed so you can get the new challenges (or download each day's zip from its page)
- an IDE where you can see your code and run commands. We recommend VS Code with [the dbt extension](https://marketplace.visualstudio.com/items?itemName=dbtLabsInc.dbt) installed, or Cursor with [the same extension](https://open-vsx.org/extension/dbtLabsInc/dbt), but you can also use Zed, nvim etc…

And for later in the calendar:

- Python, for MetricFlow and dbt Charts in the second week (we recommend [installing uv](https://docs.astral.sh/uv/getting-started/installation/) for that)
- a container tool (Docker Desktop, Colima or Podman) for two days in the second half: OpenTelemetry, where it's optional, and an Iceberg catalog, where you need it
- on Windows, PowerShell, Git Bash or WSL (not the old Command Prompt)

## Where to talk

Join #advent-of-dbt in the [dbt Community Slack](https://www.getdbt.com/community/join-the-community) to ask for help and compare notes, with one thread per day. Please keep answers out of the main channel. And share your progress on LinkedIn with #AdventOfdbt.

## Ready?

[Day 1 is open](https://dbt-labs.github.io/advent-of-dbt/day-01.html), and a new day opens every weekday at 8am CET (7am GMT, 2am ET, 6pm AEDT) until December 16. Find the project on [GitHub](https://github.com/dbt-labs/advent-of-dbt). See you at the Jaffle Shop!
