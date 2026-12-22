---
id: "24"
slug: same-package-go-callers
title: "Same-package Go callers, and why an import graph never sees them"
subtitle: >-
  In Go a package is a directory, so a call needs no import statement. A caller at mux.go:55 was never a candidate — and beside it sat a reporting bug that dropped 12 of 14 ranked items.
excerpt: >-
  One Go miss with three causes: a caller with no import edge, a package import that over-attributes evidence, and an off-by-one directory slice. Plus an unexplained partial flag that lost rows silently.
pillar: ai-native-operations
tags: [go, static-analysis, code-navigation, impact-analysis, dsh-workbench-context]
author_id: majid-asghari-tabrizi
published_at: "2026-12-22"
updated_at: "2026-12-22"
status: published
hero_image: /insights/heroes/24.svg
hero_alt: >-
  A Go package directory holding context.go and mux.go connected by a reference with no import edge, beside an unrelated package joined by a real import edge.
hero_caption: >-
  Same directory, same package, no import: the caller inside the package leaves no edge for an import-graph selector to follow.
seo_title: >-
  Same-package Go callers and the import graph
seo_description: >-
  A Go package is a directory, so a same-package call leaves no import edge. The answer missed mux.go:55 and gave an unexplained partial flag.
primary_term: same-package go callers
secondary_terms: [import graph limitations, go package resolution, silent evidence loss, static analysis accounting]
source_ids: [dsh-wbc-study, dsh-wbc-v010]
featured: false
discussion_questions:
  - "Which of your Go symbols are called from the same package only — and would an import-graph tool report any caller for them at all?"
  - "When a tool says something was cut and cannot say what, how much of its output do you still use, and who decides that threshold?"
  - "Does your review process distinguish an incomplete answer from an unaccounted one, or are both filed as 'the tool missed it'?"
related_article_ids: ["22", "23", "25"]
---

> Facts verified at commit 05ca857 (probe) and v0.1.0 (fixes)

If you use an import-graph tool on Go code, this is the limitation to know about before you trust
its output, and it is not a ranking bug.

The short version: a caller inside the same package leaves no import edge to follow, so a selector
built from import edges never has it as a candidate — no budget increase helps. The probe recorded
that miss at commit 05ca857 of the [DSH Workbench Context field study](https://quantiviq.xyz/work/dsh-workbench-context).[[1]](#ref-dsh-wbc-study) What shipped afterwards belongs to the [v0.1.0 release](https://github.com/MajidAsghariTabrizi/dsh-workbench-context/releases/tag/v0.1.0),[[2]](#ref-dsh-wbc-v010) and this note keeps the branch measurement apart from the release note. Two further defects turned up in the same feature: over-attributed evidence rows, and a silent loss path that dropped ranked items without a counter.

## Executive Summary

- `NewRouteContext` is defined at `context.go` line 33 and called at `mux.go` line 55; both files sit in one directory and therefore in one Go package.
- With no import statement in either direction, the selector returned `context.go` plus `middleware/get_head.go` — **2 files, 279 excerpt bytes** at both 4 files / 4 000 bytes and 8 files / 8 000 bytes.
- It also reported `partial: true` with **no** `partialReasons`: a flag saying something was truncated and no statement of what.
- Cause one is structural: caller evidence is built from import edges, with an exemption for same-package test files but none for same-package non-test callers.
- Cause two is over-attribution: a package import attaches an edge to every file of the package without naming a symbol, turning package tests into rows that look like evidence and are not.
- Cause three is arithmetic: the directory of a root-level file was computed with `slice(0, lastIndexOf('/'))`, which chopped the last character off and hid root-level same-package tests.

## Key Takeaways

- In Go, package membership is a directory fact, not an import fact; any tool that models only import edges is blind to same-package callers by construction.
- A candidate list that is wrong before ranking starts cannot be repaired by more budget — which is exactly what identical 279-byte answers at two budgets show.
- `partial: true` without reasons is worse than no flag: it tells a reader that something was lost and refuses to say what. Fourteen ranked items produced 12 silent drops in this repository.
- Over-attribution is the mirror image of a miss: a row that looks like evidence and is not. Twelve package tests in this repository were reported as importing the defining module without any symbol being named.
- Excerpt ranges built from a zero line are empty, so rows vanish unless the pipeline carries the real 1-based line and a counter for every drop.
- Fixing the reporting is part of fixing the tool: an `omitted.emptyExcerpt` counter and an `empty-excerpt:N` partial reason are the difference between a bounded answer and an unexplained one.

## The observation

`NewRouteContext` is defined at `context.go` line 33. It is called at `mux.go` line 55. Both files
sit in the same directory, and therefore in the same Go package.

~~~text
context.go:33   the definition of NewRouteContext
mux.go:55       a call to NewRouteContext - same package, no import
~~~

There is no import statement involved, in either direction.

Asked which files to read, the selector returned `context.go` plus `middleware/get_head.go` — a
different file, in a different package, which does import the module. **2 files, 279 excerpt
bytes**, at both 4 files / 4 000 bytes and 8 files / 8 000 bytes. The call at `mux.go:55` was not in
either answer.

It also reported `partial: true` with **no** `partialReasons` — a flag saying something was
truncated, and no statement of what. That turned out to be a separate defect.

## Package equals directory

This is the whole explanation. In Go, every file in a directory belongs to one package and shares
one namespace. Code in `mux.go` can call a function declared in `context.go` with no ceremony and
no import — there is no edge in the import graph to find, because there is no import.

Contrast TypeScript or Python, where reaching a symbol from another file means an `import`,
`require` or `from ... import` line, and that line is a graph edge a tool can follow.

## Why import edges miss them

The caller evidence in this selector is built from import edges, with one exception: same-package
**test** files are considered. A same-package non-test caller has no edge and is not exempt, so it
is never a candidate at all.

That is not a ranking failure. The candidate list was wrong before ranking started, and no budget
increase could have fixed it — which is exactly what the two-budget observation shows: identical
279 bytes at both.

## The reporting bug beside it

`partial: true` without reasons came from a different place. Block imports in Go were recorded
with `line: 0`. An excerpt range built from line 0 is empty, so the resulting evidence row was
dropped — without touching any of the `omitted` counters. Items were ranked, dropped, and never
accounted for: in this case 14 ranked items, 12 of them dropped silently. Everything the caller
received was an unexplained `partial`.

Two silent-loss paths in one feature is the kind of thing that makes a tool untrustworthy rather
than merely incomplete, because you cannot tell which miss you are looking at.

A second cause was over-attribution in the other direction: a Go package import attaches an edge to
every file of the package without naming a symbol, so every package test turned into "this test
file imports the defining module". Twelve such items in this one repository. Those are rows that
look like evidence and are not.

A third was arithmetic. The directory of a root-level file was computed with
`slice(0, lastIndexOf('/'))`, which chopped the last character off. Root-level same-package tests
such as `mux_test.go` and `tree_test.go` were therefore invisible.

<figure>
  <svg viewBox="0 0 760 400" role="img" aria-label="Two directories side by side: one Go package directory containing context.go and mux.go with a same-package call drawn as a plain reference and no import edge, and a second package directory joined by a real import edge that the selector can follow" xmlns="http://www.w3.org/2000/svg" font-family="Inter, system-ui, sans-serif">
    <defs>
      <marker id="f24-arw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#8fa3b8"/>
      </marker>
    </defs>
    <rect x="0" y="0" width="760" height="400" fill="#0d1420"/>
    <text x="24" y="34" font-size="15" fill="#d7e0ea">One package, no import edge</text>
    <text x="24" y="56" font-size="13" fill="#8fa3b8">Go: a package is a directory, and the namespace is shared</text>

    <rect x="24" y="78" width="330" height="200" rx="10" fill="#0d1420" stroke="#80c9f8" stroke-width="2"/>
    <text x="40" y="104" font-size="14" fill="#80c9f8">package chi — one directory</text>
    <rect x="40" y="120" width="180" height="46" rx="8" fill="#0d1420" stroke="#2a3a4c" stroke-width="2"/>
    <text x="54" y="140" font-size="13" fill="#d7e0ea">context.go:33</text>
    <text x="54" y="157" font-size="13" fill="#80c9f8">definition</text>
    <rect x="40" y="200" width="180" height="46" rx="8" fill="#0d1420" stroke="#2a3a4c" stroke-width="2"/>
    <text x="54" y="220" font-size="13" fill="#d7e0ea">mux.go:55</text>
    <text x="54" y="237" font-size="13" fill="#69deb9">same-package call</text>
    <path d="M130 200 L130 168" fill="none" stroke="#69deb9" stroke-width="2" marker-end="url(#f24-arw)"/>
    <text x="240" y="176" font-size="13" fill="#8fa3b8">no import</text>
    <text x="240" y="194" font-size="13" fill="#8fa3b8">statement</text>
    <text x="40" y="268" font-size="13" fill="#f27e85">no edge for the selector to find</text>

    <rect x="400" y="78" width="336" height="200" rx="10" fill="#0d1420" stroke="#2a3a4c" stroke-width="2"/>
    <text x="416" y="104" font-size="14" fill="#8fa3b8">middleware/get_head.go</text>
    <text x="416" y="130" font-size="13" fill="#8fa3b8">a different package</text>
    <rect x="416" y="148" width="200" height="46" rx="8" fill="#0d1420" stroke="#80c9f8" stroke-width="2"/>
    <text x="430" y="168" font-size="13" fill="#d7e0ea">import chi</text>
    <text x="430" y="185" font-size="13" fill="#69deb9">real edge — followed</text>
    <path d="M516 148 L516 116" fill="none" stroke="#8fa3b8" stroke-width="2" marker-end="url(#f24-arw)"/>
    <text x="416" y="228" font-size="13" fill="#8fa3b8">returned at both budgets</text>
    <text x="416" y="250" font-size="13" fill="#f5b968">2 files, 279 excerpt bytes</text>
    <text x="416" y="272" font-size="13" fill="#f5b968">partial: true — no reason given</text>

    <text x="24" y="318" font-size="13" fill="#8fa3b8">The selector followed the one edge the graph had and returned the one caller it could see.</text>
    <text x="24" y="340" font-size="13" fill="#f27e85">Raising the budget to 8 files / 8 000 bytes returned the same 279 bytes: the candidate was never in the list.</text>
    <text x="24" y="366" font-size="13" fill="#69deb9">The same-package exemption existed for test files only — non-test callers had no exemption and no edge.</text>
  </svg>
  <figcaption>Figure 1 — Why the two-budget experiment settles the diagnosis. The caller the selector did return is reachable through an import edge; the caller it missed requires no import at all. An import-graph candidate list cannot contain the second one before ranking begins, so no budget can recover it.</figcaption>
</figure>

## Three causes, one shape

The three defects above are worth reading together, because they are not three abilities the tool
lacks. They are three ways of losing information quietly.

- The dropped row had no counter. A row built from an empty excerpt range disappeared between ranking and return, and the `omitted` counters said nothing.
- The flag had no reason. `partial: true` arrived without `partialReasons`, which is a statement that something was cut and a refusal to say what.
- The arithmetic was off by one. `slice(0, lastIndexOf('/'))` produced a directory string with its last character removed, so root-level same-package tests were never considered.

Each of these is invisible in a passing test suite that only checks the rows that came back. That is
the shape of the problem: a tool can be right about every row it returns and still be wrong about
what it withheld. The counter and the reason are how a reader can tell the difference, and their
absence is what makes an incomplete answer hard to distinguish from a complete one.

## The fix

Three changes, plus a counter:

1. Block imports carry their real 1-based line, so the excerpt range is no longer empty.
2. The package-test fallback now requires the edge to name the symbol or a namespace, so twelve
   non-findings stop being reported as evidence.
3. Same-package non-test callers are found by reference in the definition's own directory and
   reported as `same-package call at line N`.
4. A new `omitted.emptyExcerpt` counter and an `empty-excerpt:N` partial reason, so a drop is
   never silent again.

Measured on the same query:

| Budget | At 05ca857 | After the fix |
|---|---|---|
| 4 files / 4 000 B | 2 files, 279 B, `partial` with no reason | 4 files, 588 B — `mux.go` line 55 and `mux_test.go` |
| 8 files / 8 000 B | 2 files, 279 B, `partial` with no reason | 5 files, 710 B, complete |

The other five probe cases came back byte-identical. Four new tests in `test/go.test.mjs` cover the
block-import line, a found same-package caller, a package test that names no symbol, and the
empty-excerpt counter.

## Status, stated plainly

The campaign recorded this fix as a description with measurements and test results, but no public
pull-request number; the v0.1.0 release-notes draft, written before that, still lists same-package
Go callers as not fixed. So do not read the "after" column as shipped behaviour — read it as what
the branch measured. The "at 05ca857" column is what the published probe returned.

The published release notes remain the list to check against before you quote a fix as shipped;
where a note and a branch measurement disagree, the note is what other people can install.

## What to do with this

For Go, treat a selector answer as a starting point *inside one package* and grep the directory.
The same-package fix makes that advice less necessary, but the advice does not depend on the fix
being merged.

More generally: three of the four problems here are not about missing abilities, they are about
silent loss — a dropped row with no counter, an unattributed flag, an arithmetic off-by-one. A tool
that says "something was cut" and cannot say what is harder to trust than one that says nothing.

## Where this field note continues

The TypeScript counterpart of this miss is [a missed caller in
TypeScript](/en/insights/a-missed-caller-in-typescript); the accounting question behind the
unexplained flag is worked through in [evidence rows are not
callers](/en/insights/evidence-rows-are-not-callers); and the budget that both notes measure is
defined in [which files should your agent
read](/en/insights/which-files-should-your-agent-read). The [insights index](/en/insights) lists
the four notes together.

## What Leaders Should Do Next

1. **Know which of your languages a graph tool cannot fully see.** (Engineering lead, first week.) For Go, ask for the same-package callers of your highest-degree function and compare them with a directory search.
2. **Demand a reason whenever something was cut.** (Tool owner, first 30 days.) If a bounded answer cannot name what it dropped, treat the answer as unusable until it can; an unattributed flag is a defect report against the tool, not a detail.
3. **Count what was dropped, every time.** (Platform owner, first 30 days.) A counter per drop reason — empty excerpt, byte limit, file limit — converts "the tool missed it" into a number you can trend.
4. **Write the reproduction for the loss, not only for the miss.** (Developer experience, first 60 days.) The four tests here assert the accounting as well as the finding: a block import keeps its line, a package test that names nothing is dropped, an empty excerpt is counted.
5. **Quote the release note, not the branch.** (Anyone citing a fix, immediately.) A measurement on a branch is a measurement; a release note is what other people can install. Keep the two apart in every write-up.

## References

1. <a id="ref-dsh-wbc-study"></a>**Majid Asghari Tabrizi** — *DSH Workbench Context: which files should a coding agent read before it edits a function?*, repository field study (Quantiviq, quantiviq.xyz/work/dsh-workbench-context), published 2026-12-22 — the pinned probe at commit 05ca857, including the Go snapshot recorded as a miss with an unexplained `partial` flag; a read-only static-analysis probe, so every figure is an answer about what the tool returned. Accessed 2026-12-22.
2. <a id="ref-dsh-wbc-v010"></a>**Majid Asghari Tabrizi** — *DSH Workbench Context v0.1.0*, release notes (GitHub, MajidAsghariTabrizi/dsh-workbench-context), 2026-12-22 — the published record to check a fix against; this note deliberately separates the branch measurement from the release note, and the release note is the author's own account rather than an independent audit. Accessed 2026-12-22.
