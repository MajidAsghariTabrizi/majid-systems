# Stage 6 article review — article 3, marketplace monetization

**STATUS: PUBLISHED on the branch (not deployed).** 2026-12-16. Review of the one new article added in Stage 6 (brief section 11.3, article 3).

## The article

| Field | English | Persian |
|---|---|---|
| Path | `content/insights/21-marketplace-monetization-incremental-value.md` | `content/insights/fa/21-marketplace-monetization-incremental-value.md` |
| Slug | `/en/insights/marketplace-monetization-incremental-value` | `/fa/insights/marketplace-monetization-incremental-value` |
| Title | Marketplace Monetization: Charge for the Incremental Value | پولی‌سازی بازارگاه: کرایه بر پایهٔ ارزش افزایشی |
| Pillar | `economics-value` | same |
| Length | ~2,065 words (validator floor 1,800) | ~2,273 words (validator floor 1,500) |
| H2 sections | 11, including the four required | 11, including the four required |
| Citations | 12 anchored sources, `[[n]](#ref-<sid>)` | same 12 |
| Internal links | 4, all `/en/...` | 4, all `/fa/...`; zero `/en/` links |
| Figure | inline SVG, current palette | inline SVG, `Estedad` font family, Persian labels |

## Sources and what each one carries

| Source id | Role in the argument |
|---|---|
| `hinterhuber-2004` | value-based pricing as an alternative to cost- and competition-based pricing |
| `rochet-tirole-2003` | platform pricing structure in two-sided markets |
| `rochet-tirole-2006` | two-sided markets: the pricing-structure result |
| `parker-vanalstyne-2005` | two-sided network effects and marketplace design |
| `armstrong-2006` | competition between platforms with cross-group externalities |
| `spence-1975` | signalling: price and structure as information |
| `amz-referral-fees` | Amazon referral fee schedule (primary, current) |
| `gplay-service-fees` | Google Play service-fee structure (primary, current) |
| `apple-smb-program` | Apple App Store small-business programme tier (primary, current) |
| `etsy-payment-fees` | Etsy payment processing fee schedules (primary, current) |
| `stripe-pricing` | published card-processing rates used as a comparison floor (primary, current) |
| `upwork-connects` | Connects as a metered participation charge (primary, current) |

## Claim discipline

- No client, logo, testimonial, revenue or adoption metric is asserted. Every number traces to a cited primary page or a peer-reviewed result.
- Fee-schedule pages are changing documents: the text attributes the figures to their source and date, not as permanent facts.
- The distinction between a fee on transaction value and a fee on incremental value is presented as the article's own argument, not as a market fact.
- Persian numbers, dates and the figure labels are machine-authored (plan A9) and need native review.

## Verification run

```
node scripts/insights-validate.mjs
INSIGHTS VALIDATE: ALL PASS — 21 EN + 21 FA articles, 35 sources,
transformation-strategy:4 economics-value:5 ai-native-operations:4
trust-governance:4 applied-industry:4
```

`scripts/audit/reference_check.py` re-run after the additions: 263 references, 129 × 200, 89 × 403, 45 × connection reset, 0 × 404. The 403s are publisher bot protection; the new DOI links that return 403 were verified through `https://doi.org/<doi>` with the CSL-JSON Accept header instead.

## Not done

A visual review of the rendered OG cards and the article figure did not happen: the model in this session declares no image input. The SVG sources were read as text and the PNGs were compared by content hash.