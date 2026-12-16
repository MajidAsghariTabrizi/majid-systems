# Phoenix repository fix — for the owner

**STATUS: OPEN — requires the owner's GitHub account.** Nothing here can be done from the site
repository. Verified against the public GitHub REST API on 2026-12-16 (no authentication;
raw facts: `docs/repositioning/raw/stage5-github-facts.json`).

## 1. What the public repository says today

| Item | Observed on 2026-12-16 | Why it conflicts with the site |
|---|---|---|
| README, line 3 | `> **A production-grade, AI-assisted financial intelligence and execution system for Arbitrum.**` | The site says Phoenix was retired on 2026-09-17 as a measured negative result (`/work/phoenix`, claims register P-2) |
| README, "Current Status" | "Phoenix supports protected, continuous production hunting with independently controlled Aave and Atlas revenue lanes." (present tense) | Describes a running system; the site says it is no longer presented as running |
| README, "License" | "Add the intended license before encouraging external reuse or contributions." (placeholder) | No licence is granted; the site's project JSON-LD currently emits `license: MIT` for every project (see §5) |
| Repository description | "Fail-closed, AI-assisted financial infrastructure for Arbitrum: Aave V3 liquidations, Atlas auctions, DEX arbitrage research. …" | No mention of retirement |
| Topics | include `production-ready` | Contradicts "retired"; the site's offline fallback data (`src/content/github.ts`) lists `retired` and `case-study` topics that the live repository does not have |
| Archived flag | `false` | A retired project that is not archived reads as maintained |
| Releases / tags | No GitHub release; tags `phoenix-prelive-shadow-v2` … `-v5`; one release `phoenix-prelive-shadow-v3` | — |
| `pushed_at` | 2026-11-11T04:14:45Z | After the retirement date; the README still has no retirement note |
| `DECISION_LEDGER.ndjson` | `docs/evidence/platform-transition-20260802/` — 2 non-empty lines, no 39,538 | The count is owner-attested (D5); see the number cross-check |

The site's Phoenix page now carries the retirement, the owner-attested count and a note that the
README has not been updated. Once the steps below are done, remove that last sentence from
`limitations[4]` in `src/content/projects.ts`.

## 2. README replacement text (exact)

Apply in this order. Each block replaces the matching text in `README.md` on `main`.

**(a) Replace the line-3 blockquote**

```markdown
> **A retired, fail-closed, AI-assisted financial intelligence and execution system for Arbitrum — kept public as a measured negative result.**
```

**(b) Insert this banner immediately under the blockquote (before "Phoenix combines …")**

```markdown
> **Status: retired on 2026-09-17.** Phoenix ran to a disciplined shutdown after a measured evaluation of the targeted opportunities: no opportunity cleared the required economic and safety gates, and no revenue transaction was executed. The repository is kept unchanged as a case study of the architecture and of a negative result. Nothing here is maintained, and nothing here is a running production system.
```

**(c) Replace the whole "Current Status" section**

````markdown
## Current Status

**Retired on 2026-09-17.** The system was shut down after a measured evaluation of the targeted pools and lanes. No opportunity cleared every profitability and safety gate, and no revenue transaction was ever submitted.

The two states below remain part of the design record, not a description of a running system:

```text
FULL_LIVE_NO_ALPHA            the system was live, exact-state authority was available, and no observed opportunity passed every gate
FIRST_POSITIVE_REALIZED_PNL   never reached — valid only after a confirmed, balance-reconciled transaction with positive realized net PnL
```

The architecture, the decision record and the negative result are kept public on purpose. The retirement is the final recorded outcome.

````

**(d) Replace the "License" section** — choose ONE:

- If a licence is granted (MIT recommended, consistent with the other repositories):

```markdown
## License

MIT — see [LICENSE](LICENSE). The code is published as a case study; it is not maintained.
```

  and add a standard MIT `LICENSE` file (copyright holder and year as the owner prefers).

- If no licence is granted:

```markdown
## License

No licence is granted. The code is published for inspection only, as a case study; it is not maintained and not intended for reuse or contribution.
```

Do not leave the placeholder sentence in place: as written it invites contributions to a retired, unlicensed repository.

## 3. Repository metadata (GitHub web UI)

1. **About → description**, replace with:
   `Retired 2026-09-17 — measured negative result, kept public as a case study. Fail-closed, AI-assisted financial intelligence and execution system for Arbitrum: Aave V3 liquidations, Atlas auctions, DEX arbitrage research.`
2. **Topics**: remove `production-ready`; add `retired`, `case-study`, `negative-result`.
3. **Settings → General → Danger Zone → Archive this repository** — do this *after* the README and metadata changes (archiving makes the repository read-only). Archiving keeps every URL stable; the site links to the repository root and never to a branch path that would change.
4. Optional: if the count should become publicly verifiable later (the alternative in decision D5), publish a sanitized artifact, for example `docs/evidence/RETIREMENT_SUMMARY.md`, stating the shadow-decision count with the query or log it was derived from. Until then the site labels the count as owner-attested.

## 4. Profile README (optional but consistent)

`MajidAsghariTabrizi/MajidAsghariTabrizi` lists Phoenix as "Arbitrum financial infrastructure …" with no
retirement note (README sha `3c6e838a`, read 2026-12-16). Suggested one-line change under the Phoenix card:
`**Retired 2026-09-17 — kept public as a measured negative result.** Fail-closed Arbitrum financial
infrastructure with independent state verification, conservative economics, and fail-closed transaction gates.`

## 5. Follow-ups inside the site (not in Stage 5 scope)

| Item | Where | Owner stage |
|---|---|---|
| `ProjectJsonLd` hard-codes `license: https://opensource.org/licenses/MIT` for every project, including Phoenix and Smart Trader, which declare no licence | `src/components/JsonLd.tsx:147` | Stage 7 (page-specific JSON-LD) — read the licence from the registry instead |
| Offline fallback topics/description for Phoenix predate the live repository | `src/content/github.ts:54-84` | Stage 7 or 8 |
| The journey still prints the Router's star count in a source label: `'GH live-verified (3★, JavaScript).'` | `src/content/journey.ts:416` | Any stage that owns the journey copy (M-2) |
