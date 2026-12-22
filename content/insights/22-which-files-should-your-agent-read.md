---
id: "22"
slug: which-files-should-your-agent-read
title: "Which files should your agent read before it edits a function?"
subtitle: >-
  A three-file checkout fixture makes the question measurable: what a bounded context selector returns, what it omits, and why 4 files and 569 bytes become 3 files and 249 bytes when one re-export changes.
excerpt: >-
  Every coding agent reads a bounded set of files before it edits. This field note measures what a file-and-byte budget returns on a checkout fixture, what it leaves out, and what the answer proves.
pillar: ai-native-operations
tags: [code-navigation, context-engineering, static-analysis, dsh-workbench-context, agent-tooling]
author_id: majid-asghari-tabrizi
published_at: "2026-12-22"
updated_at: "2026-12-22"
status: published
hero_image: /insights/heroes/22.svg
hero_alt: >-
  Two stacked answer blocks from a context selector: the live definition and its call site at one re-export, then the flipped definition with an unchanged call line.
hero_caption: >-
  One line of re-export, two different reading lists: the definition moves, the call site does not.
seo_title: >-
  Which files should your agent read before it edits?
seo_description: >-
  A three-file fixture measures a bounded context selector: 4 files and 569 bytes, the archive decoy excluded, 3 files and 249 bytes after one re-export changes.
primary_term: which files should a coding agent read
secondary_terms: [context budget for coding agents, import graph reachability, code navigation tooling, static analysis context selection]
source_ids: [dsh-wbc-study, dsh-wbc-v010]
featured: false
discussion_questions:
  - "When your coding agent edits a function, can you name the files it read — and would you accept that list as the specification of the change?"
  - "Which of your repositories would show a different answer if the import graph changed, and what would tell you the reading list went stale?"
  - "Where does a text search in your review process stand in for reachability, and what does that substitution cost when an archive copy of the same name exists?"
related_article_ids: ["23", "24", "25"]
---

> Facts verified at commit 05ca857 (probe) and v0.1.0 (fixes)

You are about to change one function. Somewhere between you and the keyboard there is an agent that can read a bounded number of files, and it is going to pick them for you. The only question that matters is which files it picks.

Here is a small fixture that makes that question answerable. It is a checkout in miniature, it needs no install and no API key, and every number below was measured on it at commit 05ca857 of the [published field study](https://quantiviq.xyz/work/dsh-workbench-context).[[1]](#ref-dsh-wbc-study) The fixes that close the misses described across this series of notes shipped with the [v0.1.0 release](https://github.com/MajidAsghariTabrizi/dsh-workbench-context/releases/tag/v0.1.0).[[2]](#ref-dsh-wbc-v010)

## Executive Summary

- A text search answers a question about text, not about reachability: on this fixture it returns ten lines across six files and never prints the call that actually runs.
- A context budget caps returned evidence — at most *N* files and at most *B* excerpt bytes — and claims nothing about how many bytes were scanned or how many model tokens the answer costs.
- Asked for the symbol `canOrder` at the anchor `app/checkout.js` with a 4-file / 4 000-byte budget, the selector returns 4 files and **569 bytes of excerpts**, with the archive decoy printed as excluded.
- Editing one re-export line changes the answer to **3 files and 249 bytes**: the definition moves to the archive rule, the test advice disappears, and the call site stays at line 4.
- The returned list is a function of the import graph, not of the text. It is a reading list, not a proof of behaviour, and it is not a claim of completeness.
- Two of the six public snapshots in the project's field notes are misses, and both are import-shape limitations rather than ranking failures.

## Key Takeaways

- Reachability is the property an editor needs and a grep cannot supply; a selector that resolves the import graph supplies it, and a matcher over text does not.
- The byte figure in a selector answer is the sum of the returned excerpt lines, not the size of the files it names — small excerpts, not whole files.
- A decoy with the same name is worth printing as excluded: the reader can see that the tool saw it and declined it, which is a different fact from the tool missing it.
- One edited re-export is enough to change the reading list, which is why a cached or hand-written list of "files to read" goes stale without anyone noticing.
- The behaviour check agrees with the graph: before the reroute three checks pass, and after it three checks run and one fails by name.
- What the fixture proves is bounded and should be stated with the proof: it proves the dependency of the answer on the graph, not the completeness of the answer.

## The puzzle

The fixture is a checkout. A single book sits in the cart with payment `pending`, and checkout
returns `accepted`. One line was changed to produce that. The line was not in the checkout screen.

Two files define `canOrder`. The live one, `shop/policy.js`, requires items *and* an approved
payment: `cart.items.length > 0 && cart.payment === "approved"`. The other, `archive/policy.js`,
checks the item list alone. Neither of them is called `canOrder` at the call site.

~~~text
examples/checkout/app/checkout.js:1:import { canOrder as permitted } from "../shop/index.js"
examples/checkout/shop/index.js:1:export { canOrder } from "./policy.js"
examples/checkout/shop/policy.js:1:export function canOrder(cart) {
examples/checkout/archive/policy.js:1:export function canOrder(cart) {
~~~

Inside `app/checkout.js`, line 1 aliases the import and line 4 calls `permitted(cart)`. The word
`canOrder` never appears at the call site.

That alias is the whole design of the fixture. A reader that matches identifiers will find the four
lines above and will not find line 4, because line 4 names the alias, not the symbol. Every claim
later in this note depends on that small piece of indirection, and it is the same indirection that
exists in real codebases wherever an import is renamed for clarity or to avoid a collision.

## What a text search gives you

`git grep -n canOrder -- examples/checkout` returns ten lines across six files: both live
definitions, the re-export, the test, and a historical comment in `notes/history.js`. That is an
honest answer about text. It is blind about reachability. It stops at the import line, so the call
that actually runs appears nowhere in the output, and the archive decoy is printed with exactly the
same weight as the live rule.

Reachability is the part you need before editing. That is what a context selector answers instead.

## What a budget is

A budget in this sense is a cap on **returned evidence**: at most *N* files and at most *B* excerpt
bytes. It is not a limit on how many bytes are scanned, and it is not a claim about model input
tokens. Two numbers, both about the answer, not about the search.

Ask the selector for the symbol `canOrder` with the anchor `app/checkout.js` and a budget of
4 files / 4 000 bytes, and the returned evidence is 4 files and **569 bytes of excerpts**:

~~~text
definition  shop/policy.js:1-3      function
call site   app/checkout.js:4       (alias permitted)
re-export   shop/index.js:1
tests       shop/policy.test.js
excluded    archive/policy.js:1     same name, not reachable
omitted     shadowed 1
~~~

Four files, and the four you would want. The byte figure is the sum of the excerpt lines returned —
small excerpts, not whole files.

<figure>
  <svg viewBox="0 0 760 400" role="img" aria-label="Two selector answers side by side: before the re-export change, the definition sits in shop/policy.js at lines 1 to 3 and a connected test file is returned; after the change, the definition moves to archive/policy.js, the test is gone, and the call site at app/checkout.js line 4 is unchanged in both answers" xmlns="http://www.w3.org/2000/svg" font-family="Inter, system-ui, sans-serif">
    <defs>
      <marker id="f22-arw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#8fa3b8"/>
      </marker>
    </defs>
    <rect x="0" y="0" width="760" height="400" fill="#0d1420"/>
    <text x="24" y="34" font-size="15" fill="#d7e0ea">One re-export line, two reading lists</text>
    <text x="24" y="56" font-size="13" fill="#8fa3b8">anchor app/checkout.js · symbol canOrder · budget 4 files / 4 000 bytes</text>

    <rect x="24" y="76" width="344" height="292" rx="10" fill="#0d1420" stroke="#2a3a4c" stroke-width="2"/>
    <text x="44" y="104" font-size="14" fill="#69deb9">before — re-export ./policy.js</text>
    <rect x="44" y="118" width="220" height="44" rx="8" fill="#0d1420" stroke="#80c9f8" stroke-width="2"/>
    <text x="56" y="138" font-size="13" fill="#d7e0ea">shop/policy.js:1-3</text>
    <text x="56" y="154" font-size="13" fill="#80c9f8">definition</text>
    <path d="M264 140 L300 140 L300 236 L264 236" fill="none" stroke="#8fa3b8" stroke-width="2" marker-end="url(#f22-arw)"/>
    <text x="306" y="176" font-size="13" fill="#8fa3b8">re-export</text>
    <text x="306" y="194" font-size="13" fill="#8fa3b8">shop/index.js:1</text>
    <rect x="44" y="212" width="220" height="44" rx="8" fill="#0d1420" stroke="#69deb9" stroke-width="2"/>
    <text x="56" y="232" font-size="13" fill="#d7e0ea">app/checkout.js:4</text>
    <text x="56" y="248" font-size="13" fill="#69deb9">call (alias permitted)</text>
    <rect x="44" y="270" width="220" height="34" rx="8" fill="#0d1420" stroke="#2a3a4c" stroke-width="2"/>
    <text x="56" y="292" font-size="13" fill="#d7e0ea">tests shop/policy.test.js</text>
    <rect x="44" y="316" width="290" height="34" rx="8" fill="#0d1420" stroke="#f27e85" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="56" y="338" font-size="13" fill="#f27e85">excluded archive/policy.js:1</text>

    <rect x="392" y="76" width="344" height="292" rx="10" fill="#0d1420" stroke="#2a3a4c" stroke-width="2"/>
    <text x="412" y="104" font-size="14" fill="#f5b968">after — re-export ../archive/policy.js</text>
    <rect x="412" y="118" width="220" height="44" rx="8" fill="#0d1420" stroke="#80c9f8" stroke-width="2"/>
    <text x="424" y="138" font-size="13" fill="#d7e0ea">archive/policy.js:1-3</text>
    <text x="424" y="154" font-size="13" fill="#80c9f8">definition</text>
    <path d="M632 140 L668 140 L668 236 L632 236" fill="none" stroke="#8fa3b8" stroke-width="2" marker-end="url(#f22-arw)"/>
    <text x="674" y="176" font-size="13" fill="#8fa3b8">re-export</text>
    <text x="674" y="194" font-size="13" fill="#8fa3b8">shop/index.js:1</text>
    <rect x="412" y="212" width="220" height="44" rx="8" fill="#0d1420" stroke="#69deb9" stroke-width="2"/>
    <text x="424" y="232" font-size="13" fill="#d7e0ea">app/checkout.js:4</text>
    <text x="424" y="248" font-size="13" fill="#69deb9">call (alias permitted)</text>
    <rect x="412" y="270" width="220" height="34" rx="8" fill="#0d1420" stroke="#2a3a4c" stroke-width="2"/>
    <text x="424" y="292" font-size="13" fill="#8fa3b8">tests none</text>
    <rect x="412" y="316" width="290" height="34" rx="8" fill="#0d1420" stroke="#f27e85" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="424" y="338" font-size="13" fill="#f27e85">excluded shop/policy.js:1</text>
  </svg>
  <figcaption>Figure 1 — The same anchor, symbol and budget, answered twice. Editing one re-export moves the definition from shop/policy.js to archive/policy.js, drops the connected test file and leaves the call at app/checkout.js line 4 exactly where it was: 4 files and 569 bytes become 3 files and 249 bytes.</figcaption>
</figure>

## The rows of a selector answer

The block above is not a search result. Each row is a different kind of claim, and reading the kinds
apart is most of the skill in using a selector well.

- **Definition.** The file and line range that declares the symbol on the live path. This is the row the editor asked for, and on this query it is `shop/policy.js`.
- **Call site.** Where the symbol is actually invoked, together with the alias that reaches it. The alias in parentheses is not decoration: it is the reason the call site is invisible to a text search.
- **Re-export.** An import edge that carries the name onward without declaring it. On this fixture the re-export is one line, and it is the line that decides which definition is live.
- **Tests.** A test file still connected to the live path. Its presence is an invitation to run it; its absence is information of a different kind, and the next section shows what that absence looks like.
- **Excluded.** A file that matched the symbol's name and was rejected for a stated reason. Here the archive rule is excluded because it is not reachable from the anchor.
- **Omitted.** A counter rather than a row. `shadowed 1` says one candidate was found and ranked below the content that was returned.

Two of those rows deserve a second look. The excluded row is the difference between a tool that
cannot see `archive/policy.js` and a tool that can see it and declines it; the second is a much more
useful thing to be told, because it is falsifiable — you can read the reason and disagree with it.
And the omitted counter is the part of the answer that tells you the list has a boundary at all. A
selector that returns four files and says nothing about what it left out has given you a list, not an
account of its own limits.

## Change one line and the answer changes

Now edit only `shop/index.js`: it re-exports from `../archive/policy.js` instead of
`./policy.js`. Same anchor, same symbol, same budget. The answer is **3 files and 249 bytes**:

~~~text
definition  archive/policy.js:1-3   function
call site   app/checkout.js:4       (alias permitted)
re-export   shop/index.js:1
tests       none
excluded    shop/policy.js:1        same name, not reachable
omitted     shadowed 1
~~~

Three things moved and one did not.

The definition moved to the archive rule. The test advice disappeared, because
`shop/policy.test.js` still imports the rule it was written against and is no longer connected to
the live path. And the call site **stayed at line 4** — the text never changed, which is exactly why
a grep-based reader still sees `permitted` and nothing else.

The behaviour check agrees. Run the fixture's own tests on disposable copies before and after:
3 checks pass before, and after the reroute 3 checks run and 1 fails, named
*blocks a cart that has not been paid for*.

That is the whole point of the fixture. The definition flipped, the behaviour flipped, and the call
line did not move.

Note also what the *former* live rule becomes in the second answer: it is now the excluded row,
with the same name and the same reason that the archive rule carried a moment earlier. The two
answers are mirror images of each other, and the only input that differs between them is which file
the re-export points at.

## What this does and does not prove

It proves that the returned list is a function of the import graph, not of the text. It does not
prove anything about your repository. It also does not prove that the list is complete: a selector
that returns a definition and a caller has answered *this* question, not *every* question about the
function. Two of the six public snapshots in the project's field notes are misses, and both are
import-shape limitations rather than ranking failures.

Two further cautions are worth stating plainly. Excerpt bytes are not token savings — the demo
measures returned bytes, nothing else. And the answer is a reading list, not a proof of behaviour.
Run the tests before you merge.

## Reproducing it

Node 22 or newer, no install, no API key, from inside a clone:

~~~sh
node scripts/demo.mjs --compare
~~~

The comparison asserts the expected before/after pair — the flipped definition, the unmoved call
line, the byte counts above — and exits non-zero when it regresses, so it runs as a CI gate rather
than as a screenshot.

## Where this field note continues

Three companion notes carry the same discipline into the cases that missed: [a missed caller in
TypeScript](/en/insights/a-missed-caller-in-typescript), [same-package Go
callers](/en/insights/same-package-go-callers) and [evidence rows are not
callers](/en/insights/evidence-rows-are-not-callers). Read them together and the pattern is the same
in each: state what the probe returned at a pinned commit, state what changed, and state what the
change does not do. The rest of the publication is on [the insights index](/en/insights).

## What Leaders Should Do Next

1. **Measure the reading list you already get.** (Engineering lead, first two weeks.) Run the selector on your three highest-churn functions and record the returned files, the excerpt bytes and the omitted counters. The point is a baseline, not a verdict.
2. **Put the claim in your agent's contract, not just in its prompt.** (Platform owner, first 30 days.) State that a pre-edit answer is a bounded reading list drawn from the import graph, and that it is not a proof that nothing else matters.
3. **Make the omission counters visible in review.** (Reviewer or CI owner, first 30 days.) A PR description that quotes a byte count and an omitted count is auditable; a PR description that quotes "the agent read the relevant files" is not.
4. **Point the comparison at your own fixture.** (Developer experience, first 60 days.) Take the fixture shape — an alias, a re-export, a same-name decoy — and assert the before/after pair in CI, so a resolver change that flips your reading list fails a check instead of shipping.
5. **Keep the behaviour check separate from the reading-list check.** (Test owner, first 60 days.) The graph tells you what to open; the tests tell you what is true. A change that passes the first and skips the second has proved nothing about behaviour.

## References

1. <a id="ref-dsh-wbc-study"></a>**Majid Asghari Tabrizi** — *DSH Workbench Context: which files should a coding agent read before it edits a function?*, repository field study (Quantiviq, quantiviq.xyz/work/dsh-workbench-context), published 2026-12-22 — the pinned probe at commit 05ca857, the six public snapshots and every figure quoted in this note; the probe is read-only static analysis, so its answers remain bounded reading lists. Accessed 2026-12-22.
2. <a id="ref-dsh-wbc-v010"></a>**Majid Asghari Tabrizi** — *DSH Workbench Context v0.1.0*, release notes (GitHub, MajidAsghariTabrizi/dsh-workbench-context), 2026-12-22 — the release that carries the fixes cited here; the notes are the author's own account of the shipped changes, not an independent audit. Accessed 2026-12-22.
