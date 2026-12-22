---
id: "25"
slug: evidence-rows-are-not-callers
title: "Evidence rows are not callers"
subtitle: >-
  One query on Flask returned 32 evidence rows that collapsed to 5 distinct findings, and every repeat spent the byte budget again. What deduplication changed, and how to read an evidence list.
excerpt: >-
  Thirty-two evidence rows, five findings. Duplicates were not untidiness: each repeat spent the same excerpt bytes, so real evidence fell off the end of the budget. Deduplicating before ranking changed both numbers.
pillar: ai-native-operations
tags: [python, static-analysis, context-engineering, code-navigation, dsh-workbench-context]
author_id: majid-asghari-tabrizi
published_at: "2026-12-22"
updated_at: "2026-12-22"
status: published
hero_image: /insights/heroes/25.svg
hero_alt: >-
  A column of 32 repeated evidence rows collapsing into five distinct findings, with excerpt bytes spent on every duplicate and an omitted counter of 36 items pushed out of the budget.
hero_caption: >-
  Thirty-two rows, five findings: the repeats bought no new evidence and spent the budget that real evidence needed.
seo_title: >-
  Evidence rows are not callers: dedup in a selector
seo_description: >-
  One Flask query returned 32 rows for 5 findings and spent the byte budget again on every repeat. Deduplicating before ranking turned 3 977 bytes into 927.
primary_term: evidence rows versus callers
secondary_terms: [deduplicating evidence, byte budget accounting, reading a bounded answer, static analysis evidence list]
source_ids: [dsh-wbc-study, dsh-wbc-v010]
featured: false
discussion_questions:
  - "When a tool reports N pieces of evidence, does your process check how many distinct findings that is before acting on the number?"
  - "Which of your repositories would show a high duplicate rate on symbols re-exported through __init__ files, and would you know it from the tool's own output?"
  - "Is a large byte spend for a small answer treated as a smell in your team, or accepted as the cost of thoroughness?"
related_article_ids: ["22", "23", "24"]
---

> Facts verified at commit 05ca857 (probe) and v0.1.0 (fixes)

A tool told me it had found 32 pieces of evidence. It had found five things. Both statements were
true at the same time, and the difference cost real budget.

That is the finding, and the cost is the reason it matters. One query on Flask at commit 05ca857 of
the [DSH Workbench Context field study](https://quantiviq.xyz/work/dsh-workbench-context)[[1]](#ref-dsh-wbc-study) returned 32 evidence rows for five distinct findings and spent 3 977 excerpt bytes doing it, reporting `byte-limit:36` as omitted. The deduplication that follows came out of [v0.1.0](https://github.com/MajidAsghariTabrizi/dsh-workbench-context/releases/tag/v0.1.0),[[2]](#ref-dsh-wbc-v010) and it turned the same query into 5 rows and 927 bytes.

## Executive Summary

- The query was what reads a framework's `.env` decision: `get_load_dotenv`, defined at `src/flask/helpers.py` line 35, with callers at `src/flask/cli.py` line 322 and `src/flask/app.py` line 623.
- The selector found all three files — and returned **32 evidence rows** that collapse to **5 distinct findings**.
- At 8 files / 8 000 bytes the answer grew to 68 rows and 7 901 bytes; the findings were the same five.
- Duplicates were emitted once per import edge, so a re-exporting `__init__` or a symbol imported through two specifiers multiplied rows without adding findings.
- Each duplicate spent the same excerpt bytes **again**, which is why the 4/4 000 answer reported `byte-limit:36` as omitted: 36 items dropped after bytes went to copies.
- The fix deduplicates items by `[kind, path, reason]` **before** ranking, so the `partial` and `omitted` counters describe distinct work: 32 rows and 3 977 bytes became 5 rows and 927 bytes with `partial: false`.

## Key Takeaways

- Count distinct triples, not rows: a row count is the number of edges that reached a finding, not the number of findings and not the number of callers.
- An inflated count on its own is a reporting flaw; an inflated count that evicts real evidence is a correctness problem, because the thing you wanted may be exactly what got pushed out.
- Deduplicate before ranking, not after: after ranking, duplicates still occupy ranking slots and skew the limits.
- Read the omission counters and not just the flag; `partial: true` says something was cut, and the reasons beside it are the useful part.
- Treat a large byte spend for a small answer as a smell — visible from outside, without reading the tool's source.
- Excerpt bytes are returned evidence bytes; they are not model tokens, and the dedup fix does not resolve import shapes that were never resolved.

## The observation

The question was what reads a framework's `.env` decision: `get_load_dotenv`, defined at
`src/flask/helpers.py` line 35, with callers at `src/flask/cli.py` line 322 and
`src/flask/app.py` line 623.

Asked which files to open, the selector found all three. It also returned **32 evidence rows** —
and those 32 rows collapse to **5 distinct findings**.

| Budget | Files | Rows | Distinct findings | Excerpt bytes |
|---|---|---|---|---|
| 4 files / 4 000 B | 4 | 32 | 5 | 3 977 |
| 8 files / 8 000 B | 4 | 68 | 5 | 7 901 |

At the second budget the answer grew to 68 rows by spending nearly double the bytes, and the
findings were the same five. **32 rows are not 32 callers.** Neither are 68.

## Why one finding becomes many rows

An evidence row was emitted once per import edge. So a finding repeated once for every edge that
reached it:

- a package `__init__` that re-exports several names from one module produces an edge per
  re-exported name;
- a file that imports the symbol through two specifiers produces two edges;
- each of those edges emits the same `[kind, path, reason]` triple.

A four-file fixture isolated it: a package `__init__` re-exporting several names from one module
plus a module importing two of them produced **16 rows for 6 distinct findings** — 14 rows
described as callers covering 2 files.

The triple is the identity of a finding, and that is what makes the duplication visible. Three
edges that reach the same file for the same stated reason are describing one thing three times; the
row is a record of how the tool got there, and the triple is the thing it got to. Reading a list of
evidence as a list of findings therefore means grouping it by that triple before doing anything
else with the count.

## Why the duplication was expensive, not cosmetic

This is the part that makes it a bug rather than untidiness. The budget is excerpt bytes. Each
duplicate row spent the same excerpt bytes **again**. So the repeats consumed the budget and later,
real evidence fell off the end. At the 4/4 000 budget the answer reported `byte-limit:36` as
omitted — 36 items dropped because bytes had been spent on copies of findings already listed.

An inflated count on its own would be a reporting flaw. An inflated count that also evicts real
evidence is a correctness problem, because the thing you wanted may be exactly what got pushed out.

<figure>
  <svg viewBox="0 0 760 400" role="img" aria-label="Thirty-two stacked evidence rows on the left collapsing into five distinct findings in the centre, with a byte budget bar on the right showing 3,977 bytes spent and 36 items dropped at the byte limit before deduplication and 927 bytes spent with no drop after it" xmlns="http://www.w3.org/2000/svg" font-family="Inter, system-ui, sans-serif">
    <defs>
      <marker id="f25-arw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#8fa3b8"/>
      </marker>
    </defs>
    <rect x="0" y="0" width="760" height="400" fill="#0d1420"/>
    <text x="24" y="34" font-size="15" fill="#d7e0ea">32 rows, 5 findings</text>
    <text x="24" y="56" font-size="13" fill="#8fa3b8">symbol get_load_dotenv · anchor src/flask/cli.py · python</text>

    <g>
      <rect x="24" y="76" width="150" height="16" rx="4" fill="#0d1420" stroke="#f27e85" stroke-width="1.5"/>
      <rect x="24" y="96" width="150" height="16" rx="4" fill="#0d1420" stroke="#f27e85" stroke-width="1.5"/>
      <rect x="24" y="116" width="150" height="16" rx="4" fill="#0d1420" stroke="#f27e85" stroke-width="1.5"/>
      <rect x="24" y="136" width="150" height="16" rx="4" fill="#0d1420" stroke="#f27e85" stroke-width="1.5"/>
      <rect x="24" y="156" width="150" height="16" rx="4" fill="#0d1420" stroke="#f27e85" stroke-width="1.5"/>
      <rect x="24" y="176" width="150" height="16" rx="4" fill="#0d1420" stroke="#f27e85" stroke-width="1.5"/>
      <rect x="24" y="196" width="150" height="16" rx="4" fill="#0d1420" stroke="#f27e85" stroke-width="1.5"/>
      <rect x="24" y="216" width="150" height="16" rx="4" fill="#0d1420" stroke="#f27e85" stroke-width="1.5"/>
    </g>
    <text x="30" y="252" font-size="13" fill="#f27e85">32 evidence rows at 4 / 4 000 B</text>
    <text x="30" y="272" font-size="13" fill="#8fa3b8">68 rows at 8 / 8 000 B</text>
    <text x="30" y="292" font-size="13" fill="#8fa3b8">one row per import edge</text>

    <path d="M180 152 L236 152" fill="none" stroke="#8fa3b8" stroke-width="2" marker-end="url(#f25-arw)"/>

    <g>
      <rect x="244" y="76" width="150" height="16" rx="4" fill="#0d1420" stroke="#69deb9" stroke-width="1.5"/>
      <rect x="244" y="104" width="150" height="16" rx="4" fill="#0d1420" stroke="#69deb9" stroke-width="1.5"/>
      <rect x="244" y="132" width="150" height="16" rx="4" fill="#0d1420" stroke="#69deb9" stroke-width="1.5"/>
      <rect x="244" y="160" width="150" height="16" rx="4" fill="#0d1420" stroke="#69deb9" stroke-width="1.5"/>
      <rect x="244" y="188" width="150" height="16" rx="4" fill="#0d1420" stroke="#69deb9" stroke-width="1.5"/>
    </g>
    <text x="250" y="228" font-size="13" fill="#69deb9">5 distinct findings</text>
    <text x="250" y="248" font-size="13" fill="#8fa3b8">dedup by kind, path, reason</text>
    <text x="250" y="268" font-size="13" fill="#8fa3b8">before ranking</text>

    <path d="M400 152 L456 152" fill="none" stroke="#8fa3b8" stroke-width="2" marker-end="url(#f25-arw)"/>

    <text x="464" y="84" font-size="13" fill="#8fa3b8">excerpt bytes spent</text>
    <rect x="464" y="96" width="272" height="26" rx="6" fill="#0d1420" stroke="#2a3a4c" stroke-width="2"/>
    <rect x="466" y="98" width="268" height="22" rx="5" fill="#f27e85" opacity="0.55"/>
    <text x="472" y="114" font-size="13" fill="#d7e0ea">3 977 B — duplicates spend it again</text>
    <rect x="464" y="140" width="272" height="26" rx="6" fill="#0d1420" stroke="#2a3a4c" stroke-width="2"/>
    <rect x="466" y="142" width="63" height="22" rx="5" fill="#69deb9" opacity="0.65"/>
    <text x="474" y="180" font-size="13" fill="#69deb9">927 B — after dedup</text>

    <rect x="464" y="200" width="272" height="92" rx="8" fill="#0d1420" stroke="#f5b968" stroke-width="2"/>
    <text x="478" y="224" font-size="13" fill="#f5b968">at 4 / 4 000 bytes</text>
    <text x="478" y="246" font-size="13" fill="#d7e0ea">omitted: byte-limit:36</text>
    <text x="478" y="266" font-size="13" fill="#d7e0ea">36 items pushed out of budget</text>
    <text x="478" y="286" font-size="13" fill="#69deb9">after dedup: partial false</text>

    <text x="24" y="340" font-size="13" fill="#8fa3b8">The repeat bought no new evidence and consumed the budget that later evidence needed.</text>
    <text x="24" y="362" font-size="13" fill="#d7e0ea">Count distinct triples, not rows: 32 rows were 5 findings, and 68 rows were the same five.</text>
  </svg>
  <figcaption>Figure 1 — Duplication is a budget problem, not a tidiness problem. Every repeated row spent the same excerpt bytes again, so the byte limit arrived early and 36 items were dropped; after deduplicating by kind, path and reason before ranking, the same five findings arrive in 927 bytes with no partial flag.</figcaption>
</figure>

## What a duplicate rate looks like from outside

Nothing in the observation above needed access to the tool's source. Both numbers came back in the
answer itself: 32 rows, and — read as a group — five findings. Dividing one by the other gives
between six and seven rows per finding at the smaller budget, and the same five findings at the
larger budget were carried by 68 rows. The isolated fixture showed the same effect at a smaller
scale, 16 rows for 6 distinct findings.

That is the practical test: if the number of rows grows with the budget while the number of
distinct findings does not, the extra budget is buying repetition. In this query the second budget
nearly doubled the bytes — from 3 977 to 7 901 — and returned exactly the same five findings. Any
reader who groups the answer before trusting it would have seen the defect at the first budget and
would not have needed a second one.

The corollary is the uncomfortable one. A duplicate rate is not visible in a tool's own summary
line, because the summary reports what the tool emitted, not what it found once. If you only ever
read the headline count, the first signal that repeats are competing for your budget is evidence
that went missing, and by then the omission looks like a coverage limit rather than a bug.

## The fix

Deduplicate items by `[kind, path, reason]` **before** ranking.

The ordering matters. Deduplicating after ranking would still have let duplicates occupy ranking
slots and skew the limits; doing it before means the `partial` and `omitted` counters describe
distinct work. Afterwards, one query returns:

| | At 05ca857 | After PR #4 |
|---|---|---|
| Rows | 32 | 5 |
| Distinct findings | 5 | 5 |
| Excerpt bytes | 3 977 | 927 |
| `partial` | `partial` with `byte-limit:36` omitted | `partial: false` |

In the isolated fixture the same change took that query to 5 rows and 927 bytes with
`partial: false`. The other five probe cases were unchanged, the demo comparison still passed, and
the offline benchmark gate stayed PASS. Two new tests live in `test/dedup.test.mjs`, one of which
fails against the original `lib/selector.mjs`. The change is a single deduplication loop before
ranking; reverting the commit undoes it.

These counts describe the Flask query only. They are one project, one question, two budgets — not
a general claim about duplicate rates.

## How to read an evidence list

Three habits fall out of this.

**Count distinct triples, not rows.** If a tool hands you a list of evidence, group it by whatever
the tool calls the identifying fields of a finding. The row count is a count of edges that reached
the finding, not the number of findings and not the number of callers.

**Read the omission counters, not just the flag.** `partial: true` is a statement that something
was cut; the reasons beside it are the useful part. If reasons are missing, the accounting is
broken, and a broken counter cannot tell you what you lost.

**Treat a large byte spend for a small answer as a smell.** Thirty-two rows for five findings at
97 % of the byte budget means the budget was being spent on repetition. That is detectable from the
outside, without reading the source of the tool.

## What is deliberately not claimed

The dedup fix does not make unresolved import shapes resolve. A same-package Go caller still has no
import edge, and dynamic imports are still out of scope. Bounded static analysis returns a reading
list; it does not prove behaviour, and it does not measure model tokens. Excerpt bytes are returned
evidence bytes.

What changed is narrower and worth stating exactly: the same findings now arrive without the
duplicates, so the budget buys more distinct evidence, and the numbers a reader sees mean what the
field names say they mean.

## Where this field note continues

The two import shapes this note declines to fix are worked through in [same-package Go
callers](/en/insights/same-package-go-callers) and [a missed caller in
TypeScript](/en/insights/a-missed-caller-in-typescript); the budget these rows compete for is
defined in [which files should your agent
read](/en/insights/which-files-should-your-agent-read). The [insights index](/en/insights) lists
all four notes.

## What Leaders Should Do Next

1. **Ask for distinct findings, not row counts.** (Engineering lead, first week.) When a tool reports evidence, require the grouped number beside it; a count of edges is not a count of callers.
2. **Put a duplicate-rate check on your selector.** (Platform owner, first 30 days.) Group any answer by its identifying fields and record rows per finding; a rising ratio is a budget defect you can see before it costs you a review.
3. **Treat "spent most of the budget, returned few findings" as an alarm.** (Tool owner, first 30 days.) The smell is visible from outside the tool, so it needs no source access to detect — only a habit of looking at both numbers together.
4. **Require reasons beside every partial flag.** (Library maintainer, first 60 days.) A flag without reasons cannot tell you what you lost, and an accounting you cannot audit is not an accounting.
5. **Write the dedup test against the old code first.** (Developer experience, first 60 days.) One of the two new tests fails against the original selector; that is what makes the fix a regression guard rather than a patch.

## References

1. <a id="ref-dsh-wbc-study"></a>**Majid Asghari Tabrizi** — *DSH Workbench Context: which files should a coding agent read before it edits a function?*, repository field study (Quantiviq, quantiviq.xyz/work/dsh-workbench-context), published 2026-12-22 — the pinned probe at commit 05ca857 that recorded the Flask answer, its 32 rows and the `byte-limit:36` omission; the figures describe one project, one question and two budgets, not a general duplicate rate. Accessed 2026-12-22.
2. <a id="ref-dsh-wbc-v010"></a>**Majid Asghari Tabrizi** — *DSH Workbench Context v0.1.0*, release notes (GitHub, MajidAsghariTabrizi/dsh-workbench-context), 2026-12-22 — the release that carries the deduplication change; the notes are the author's own account of shipped changes, not an independent audit. Accessed 2026-12-22.
