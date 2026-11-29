# Accessibility report — WCAG 2.2 AA

Method: axe-core 4.10.2 injected into the final production build (2026-11-29, `next start`, isolated preview), rules tagged `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`, on 41 key routes × 2 viewports (1440×900, 390×844) = 82 pages, plus structural probes (lang, title, single h1, skip link, image alts, target sizes, canvas aria-hidden, reduced-motion freeze) and the contrast probe over 5,751 text nodes. Same protocol run on the baseline build for comparison. Script: `scripts/redesign/a11y_probe.py`.

## Headlines

1. ✅ **0 colour-contrast failures** (baseline: 60 nodes on 14 pages). Fixed in this pass: simulator journey steps (`.sj-step.idle`), lab `.mute` rows, the de-emphasised simulator era column (`.sms-label`), 956 legacy failures resolved by the token migration, 1 broken accent-fill rule.
2. ✅ **0 link-in-text-block failures** (baseline: 4; interim redesign: 22 — accent links inside prose are now underlined, the WCAG-sanctioned distinction).
3. ⚠️ 3 structural rules remain **pre-existing and identical in the baseline** (not introduced, not fixed by a visual redesign): `nested-interactive` (SVG diagrams with `role="img"` containing links: /journey, /en/lab), `scrollable-region-focusable` (tables/pre in overflow containers on 4 pages), `target-size` (2 inline repo links on one insight page, 4 nodes).

## Verdict matrix

| Rule (WCAG 2.2 AA) | Baseline (82 pages) | Redesign final (82 pages) | Status |
| --- | --- | --- | --- |
| color-contrast | 14 pages / 60 nodes | **0 / 0** | ✅ fixed |
| link-in-text-block | 4 / 4 | **0 / 0** | ✅ fixed |
| nested-interactive | 4 / 5 | 4 / 5 | ⚠️ pre-existing (needs `role` change on 3 SVG diagrams) |
| scrollable-region-focusable | 4 / 4 | 4 / 4 | ⚠️ pre-existing (needs `tabindex` on 3 scroll containers) |
| target-size (minimum) | 2 / 4 | 2 / 4 | ⚠️ pre-existing (inline links in an article) |
| html-has-lang / document-title / h1 / skip-link / img-alt / label | 0 | **0** | ✅ |
| canvas aria-hidden | n/a | 0 violations | ✅ |
| reduced motion: canvas pixel-identical over 1.5 s | n/a | diff 0 / max 0, 0 running animations, `data-motion="paused"` | ✅ |

## Structural checks (82 pages)

| Check | Result |
| --- | --- |
| `<html lang>` present and matches locale | 82/82 |
| Non-empty `<title>` | 82/82 |
| Exactly one `<h1>` | 82/82 |
| Skip link first in DOM, becomes visible on focus | 82/82 |
| Images without `alt` | 0 |
| Keyboard: focus ring 2px accent + 2px offset on all interactive elements (`base.css` `:focus-visible`) | rule present |
| Small targets (< 24 px, no aria-label) | 59 inline text links — same count as baseline (inline links in prose, WCAG 2.2 "inline" exception) |

## Keyboard and screen-reader notes (Observed)

- Layer chips on the tree are `<button aria-pressed>`; the inspector is a `role="region"` with the layer title as its name; "01 / 07" index is `aria-hidden` (as before).
- The WebGL canvas is `aria-hidden="true"`; the poster `<img>` carries the descriptive `alt`.
- Pause control is a real `<button>` with its state in `data-motion` on the root; `prefers-reduced-motion` pauses without user action.
- FA: `lang="fa" dir="rtl"`; no `text-transform` or negative tracking remains in the design system (removed in this pass because CSS uppercase changes visible copy).

## Not known

- Screen-reader testing with NVDA/VoiceOver was not performed in this session (no audio output available); semantics above are verified from the DOM only.
- The 3 pre-existing structural rules are documented for a follow-up: they need attribute/role changes in legacy components (`src/components/journey/JourneyExperience.tsx`, the lab architecture SVG, the markdown table/pre renderers), which is outside a visual-only change set and would alter the content gate's hashed static set.
