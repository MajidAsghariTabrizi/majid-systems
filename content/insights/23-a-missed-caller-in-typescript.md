---
id: "23"
slug: a-missed-caller-in-typescript
title: "A missed caller in TypeScript, and the .js specifier behind it"
subtitle: >-
  A NodeNext import spells ./rank.js while the file on disk is rank.ts. The selector returned the definition alone with partial=false — and that flag promises less than it appears to.
excerpt: >-
  One missed caller in a TypeScript project isolates two separate facts: what partial=false does and does not promise about coverage, and the compiled-extension resolver rule that hid the call.
pillar: ai-native-operations
tags: [typescript, nodenext, static-analysis, code-navigation, dsh-workbench-context]
author_id: majid-asghari-tabrizi
published_at: "2026-12-22"
updated_at: "2026-12-22"
status: published
hero_image: /insights/heroes/23.svg
hero_alt: >-
  An import line naming ./rank.js pointing at a rank.ts file on disk, with the resolver's literal probes failing and the TypeScript twin probe reaching the definition.
hero_caption: >-
  The import names the emitted file; the tree holds the source. A resolver that only probes literal paths sees no edge at all.
seo_title: >-
  A missed caller in TypeScript: the .js specifier
seo_description: >-
  A NodeNext import spells ./rank.js while the file is rank.ts. Why the answer was one file with partial=false, and the twin-probe rule that fixed it.
primary_term: typescript nodenext import .js specifier
secondary_terms: [compiled extension twin, partial flag meaning, bounded static analysis, code navigation in typescript]
source_ids: [dsh-wbc-study, dsh-wbc-v010]
featured: false
discussion_questions:
  - "When a bounded tool returns a small answer with a comfortable flag beside it, does your process treat the flag as coverage or as an accounting statement?"
  - "Which of your repositories mix TypeScript source, emitted JavaScript and moved specifiers, and where would a missed import edge change a review decision?"
  - "What is your cheapest reproduction path when a tool misses something — a whole project, or a fixture that shows what did not change between the failing and the passing case?"
related_article_ids: ["22", "24", "25"]
---

> Facts verified at commit 05ca857 (probe) and v0.1.0 (fixes)

The most useful thing this miss taught was about a flag, not about a language.

That is the short answer to the title. On a TypeScript project, a bounded context selector answered a question about `rankAll` with one file — the definition — and marked the answer `partial: false` at every budget tried. The caller was there the whole time: one file, one call, one import line that spelled the emitted `.js` name while the tree held the `.ts` source. The record of that miss, and the fixes it produced, was published at commit 05ca857 of the [DSH Workbench Context field study](https://quantiviq.xyz/work/dsh-workbench-context).[[1]](#ref-dsh-wbc-study) The resolver change that closes it shipped with [v0.1.0](https://github.com/MajidAsghariTabrizi/dsh-workbench-context/releases/tag/v0.1.0).[[2]](#ref-dsh-wbc-v010)

## Executive Summary

- `rankAll` is defined at `src/rank.ts` line 87 and called once, at `src/compile.ts` line 55, imported at line 20 of the same file as `'./rank.js'`.
- Asked which files a reader should open, the selector returned **1 file and 211 excerpt bytes**, and doubling the budget to 8 files / 8 000 bytes changed nothing.
- `partial: false` with no `partialReasons` means the list was not cut short; it does not mean the list contained everything that mattered.
- An empty candidate set is perfectly compatible with `partial: false`: nothing was truncated because nothing was found.
- The cause is the TypeScript/NodeNext convention of writing the emitted `.js` name in a relative specifier while the source file on disk is `.ts`.
- The fix probes the TypeScript twin of the written extension after the literal file fails, so a real neighbouring `.js` file still wins.

## Key Takeaways

- A green flag on a small answer is evidence that the tool was not squeezed, not evidence that the answer is right.
- Read the flag beside a bounded answer as an accounting statement about the budget; read the list itself as the answer, and judge it separately.
- `./rank.js` is the correct specifier for a file currently named `rank.ts` in a NodeNext project: the resolver does not guess extensions and the compiler does not rewrite specifiers.
- The reproduction that settled the cause was two fixtures differing in one fact — whether a literal `rank.js` exists beside the source — not a full-project sweep.
- The twin probes run after the literal probe, never instead of it, so a project that ships both files keeps its existing answer.
- The fix adds one well-understood rule to resolution; it does not add semantic understanding, and dynamic imports remain out of scope.

## The observation

In a TypeScript project, `rankAll` is defined at `src/rank.ts` line 87. Exactly one file calls it:
`src/compile.ts` line 55. Line 20 of that same file imports it.

~~~text
src/compile.ts:20   import { rankAll } from './rank.js'
src/compile.ts:55   a call to rankAll
src/rank.ts:87      the definition of rankAll
~~~

The import line is quoted verbatim; the other two rows give the location of the call and the
definition that the probe recorded.

Asked which files a reader should open, the selector returned `src/rank.ts` and nothing else:
**1 file, 211 excerpt bytes**. Doubling the budget from 4 files / 4 000 bytes to 8 files / 8 000 bytes
changed nothing. Same one file, same 211 bytes, and the call at line 55 was not in either answer.

## What partial=false means

The answer carried `partial: false` and no `partialReasons`, at both budgets.

That flag is a statement about the budget. `partial: true` means the selector had to cut its list
short — a file limit, a byte limit, a candidate limit, and it should name which. `partial: false`
means the list was not cut short.

It does **not** mean the list contained everything that mattered. An empty candidate set is
perfectly compatible with `partial: false`: nothing was truncated, because nothing was ever found.
The flag describes the accounting, not the coverage. Reading `partial: false` as "complete" is the
mistake this case exists to prevent.

That distinction is worth holding onto whenever you read a bounded tool's output. A comfortable
green flag on a small answer is not evidence that the answer is right — it is evidence that the
tool was not squeezed.

The reason it matters in practice is that the two failure modes look identical from the outside. A
tool that was cut short and a tool that never found the candidate both present a short answer. Only
the flag distinguishes them, and only if the flag is read for what it describes. In this case the
flag was truthful at both budgets and the answer was still incomplete — a combination that is easy
to misread and expensive to discover in review.

## Why a TypeScript file imports ./rank.js

This is not a mistake in the project. Node's ESM resolver does not guess extensions, and the
TypeScript compiler does not rewrite relative specifiers. So a NodeNext project writes the **emitted
JavaScript name** in the import while the source file in the tree is `.ts`. `./rank.js` is the
correct specifier for a file that is currently `rank.ts`.

Which means any tool that resolves imports by consulting the filesystem has to know this rule.

## Where the resolver stopped

At the failing revision, `resolveSpecifier` probed the written specifier plus extensions. For
`./rank.js` that means it looked for:

~~~text
rank.js.ts        rank.js.js        rank.js/index.ts
~~~

None of those exist. The real file is `rank.ts`. Because the file that owns the import had every
outgoing edge reported unresolved, it never became caller evidence for anything — and the
definition stood alone.

## Isolating the cause with a four-file fixture

The fix needed a smaller question than "does it work on this project". Two fixtures settled it:

| Fixture | Contents | Result at 05ca857 |
|---|---|---|
| `ts-js-specifier` | `./rank.js` import next to `rank.ts` | definition alone |
| `ts-js-specifier-real-js` | the same import, with a **real** `rank.js` beside it | definition + caller + test |

Same TypeScript, same import syntax, same selector — the only difference is whether the literal
`.js` file exists. So the failure is the specifier, not the language. That is what a reproduction
should narrow down before anyone starts rewriting a resolver.

<figure>
  <svg viewBox="0 0 760 400" role="img" aria-label="A resolution path diagram: the written specifier ./rank.js probes rank.js.ts, rank.js.js and rank.js/index.ts, all of which do not exist; one probe later the TypeScript twin rank.ts resolves and the import edge becomes caller evidence" xmlns="http://www.w3.org/2000/svg" font-family="Inter, system-ui, sans-serif">
    <defs>
      <marker id="f23-arw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#8fa3b8"/>
      </marker>
    </defs>
    <rect x="0" y="0" width="760" height="400" fill="#0d1420"/>
    <text x="24" y="34" font-size="15" fill="#d7e0ea">Specifier ./rank.js — probes in order</text>
    <text x="24" y="56" font-size="13" fill="#8fa3b8">src/compile.ts:20 → which file does this edge reach?</text>

    <rect x="24" y="78" width="230" height="52" rx="8" fill="#0d1420" stroke="#80c9f8" stroke-width="2"/>
    <text x="38" y="100" font-size="13" fill="#d7e0ea">./rank.js</text>
    <text x="38" y="118" font-size="13" fill="#80c9f8">written specifier</text>
    <path d="M254 104 L300 104" fill="none" stroke="#8fa3b8" stroke-width="2" marker-end="url(#f23-arw)"/>

    <rect x="304" y="78" width="200" height="46" rx="8" fill="#0d1420" stroke="#f27e85" stroke-width="2"/>
    <text x="318" y="99" font-size="13" fill="#f27e85">rank.js.ts</text>
    <text x="318" y="115" font-size="13" fill="#8fa3b8">not found</text>
    <rect x="304" y="132" width="200" height="46" rx="8" fill="#0d1420" stroke="#f27e85" stroke-width="2"/>
    <text x="318" y="153" font-size="13" fill="#f27e85">rank.js.js</text>
    <text x="318" y="169" font-size="13" fill="#8fa3b8">not found</text>
    <rect x="304" y="186" width="200" height="46" rx="8" fill="#0d1420" stroke="#f27e85" stroke-width="2"/>
    <text x="318" y="207" font-size="13" fill="#f27e85">rank.js/index.ts</text>
    <text x="318" y="223" font-size="13" fill="#8fa3b8">not found</text>

    <text x="304" y="256" font-size="13" fill="#8fa3b8">all three literal probes fail</text>
    <path d="M504 209 L552 209 L552 300 L504 300" fill="none" stroke="#8fa3b8" stroke-width="2" marker-end="url(#f23-arw)"/>
    <text x="566" y="246" font-size="13" fill="#f5b968">then the</text>
    <text x="566" y="264" font-size="13" fill="#f5b968">twin probe</text>

    <rect x="304" y="278" width="200" height="46" rx="8" fill="#0d1420" stroke="#69deb9" stroke-width="2"/>
    <text x="318" y="299" font-size="13" fill="#d7e0ea">rank.ts</text>
    <text x="318" y="315" font-size="13" fill="#69deb9">the real file</text>
    <rect x="24" y="278" width="230" height="46" rx="8" fill="#0d1420" stroke="#69deb9" stroke-width="2"/>
    <text x="38" y="299" font-size="13" fill="#d7e0ea">edge resolved</text>
    <text x="38" y="315" font-size="13" fill="#69deb9">caller evidence kept</text>
    <path d="M254 301 L300 301" fill="none" stroke="#8fa3b8" stroke-width="2" marker-end="url(#f23-arw)"/>

    <text x="24" y="362" font-size="13" fill="#8fa3b8">A real rank.js beside the source still wins: the twin probes run after the literal probe, never instead of it.</text>
    <text x="24" y="382" font-size="13" fill="#f5b968">At 05ca857 the edge was reported unresolved, so the definition stood alone at both budgets.</text>
  </svg>
  <figcaption>Figure 1 — The probe order that separated the two fixtures. The literal probes for a written .js specifier fail against a .ts source; adding the compiled-extension twin to the end of the sequence resolves the edge, which is what turns a lone definition into a definition with a caller.</figcaption>
</figure>

## What a reproduction has to narrow

A miss in a real repository is a large space of possible causes: the language, the import syntax,
the resolver, the ranking, the budgets. The fixture pair above removes all but one of them, and the
removal is the useful part of the work.

The two fixtures are the same TypeScript, the same import syntax and the same selector. They differ
in a single fact — whether a literal `rank.js` exists next to the source. When one of them
reproduces the miss and the other does not, the specifier is the cause and nothing else needs to be
investigated. That is a cheaper conclusion than reading the resolver from the top, and it is much
harder to argue with afterwards.

The same logic explains why a full-project sweep is a poor reproduction tool: it changes many things
at once, so a passing run after a change tells you that something worked, not what. A fixture that
holds everything fixed except the suspected cause answers a smaller and more durable question, and
it keeps answering it after the code has moved on.

## The fix

After the literal file and the manifest probes fail, probe the TypeScript twin of the written
extension:

~~~text
.js  -> .ts .tsx .mts .cts
.jsx -> .tsx
.mjs -> .mts
.cjs -> .cts
~~~

A real neighbouring `.js` file still wins — the twin probes run after the literal one, never
instead of it. So projects that genuinely ship both files keep their existing answer.

Measured on the same query:

| | At 05ca857 | After PR #3 |
|---|---|---|
| Files | 1 | 4 |
| Excerpt bytes | 211 | 596 |
| Caller `src/compile.ts:55` | not returned | returned |
| Test | not returned | `src/rank.test.ts` |
| Importer | not returned | `src/index.ts` |

The other five cases in the six-project probe came back byte-identical, the demo comparison still
passed, and the offline benchmark gate stayed PASS. The test suite went from 79 of 79 to 81 of 81
with two new tests in `test/specifier.test.mjs` — one of which fails against the original
`lib/indexer.mjs`, which is the point of writing it first.

The change itself is one helper plus one call site in `lib/indexer.mjs`, and reverting the commit
undoes it.

## What the fix does not do

The selector is still bounded static analysis. Dynamic imports, computed specifiers and runtime
wiring are not resolved, and a same-package Go caller still has no import edge at all. Resolution
gained one well-understood rule — the compiled extension twin — not general semantic understanding.

Two habits follow. When an answer is smaller than you expected, check whether the flag you are
reading describes the budget or the result. And when a tool misses something, the useful
reproduction is the one that shows what did *not* change between the failing and the passing case.

## Where this field note continues

The same discipline is applied to a different import shape in [same-package Go
callers](/en/insights/same-package-go-callers), to duplicated evidence in [evidence rows are not
callers](/en/insights/evidence-rows-are-not-callers), and to the fixture that made the budget
itself measurable in [which files should your agent
read](/en/insights/which-files-should-your-agent-read). Together they are the four notes of one
campaign; the [insights index](/en/insights) lists them with the rest of the publication.

## What Leaders Should Do Next

1. **Read flags as accounting, not as coverage.** (Engineering lead, first week.) When a bounded tool reports that it did not truncate, treat that as a statement about the budget and ask separately whether the answer is complete.
2. **Make the small-answer case a review question.** (Reviewer, first 30 days.) "One file for a symbol with one caller" is the shape of this miss; a reviewer who knows that shape will ask for the caller by line number.
3. **Write the failing test before the resolver change.** (Platform owner, first 30 days.) The two new tests here, one of which fails against the original indexer, are what make the fix reversible and the regression visible.
4. **Give every resolver rule an ordering statement.** (Library maintainer, first 60 days.) "Literal probe first, twin probes after" is the sentence that keeps projects shipping both files from regressing; a rule without an order is a rule that will be re-litigated.
5. **State the boundary of the fix in the release note.** (Release owner, same day.) Dynamic imports, computed specifiers and runtime wiring stay unresolved; a fix described without its boundary is read as more than it is.

## References

1. <a id="ref-dsh-wbc-study"></a>**Majid Asghari Tabrizi** — *DSH Workbench Context: which files should a coding agent read before it edits a function?*, repository field study (Quantiviq, quantiviq.xyz/work/dsh-workbench-context), published 2026-12-22 — the pinned probe at commit 05ca857 and the six public snapshots behind the before-and-after figures in this note; static analysis over resolved imports, so the answer is bounded by that method. Accessed 2026-12-22.
2. <a id="ref-dsh-wbc-v010"></a>**Majid Asghari Tabrizi** — *DSH Workbench Context v0.1.0*, release notes (GitHub, MajidAsghariTabrizi/dsh-workbench-context), 2026-12-22 — the release that carries the compiled-extension twin probe; the notes are the author's own account of shipped changes, not an independent audit. Accessed 2026-12-22.
