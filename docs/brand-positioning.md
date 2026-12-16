# Brand positioning — Quantiviq (Stage 1 decision record)

**STATUS: PROPOSED — ready to implement once the owner confirms four decisions (section 9).** The brief's positioning (`2) is adopted as the target because the live-site evidence supports its diagnosis; what changes is *how* it lands on a site that already has substantial, honest content.

## 1. Positioning

| Element | English | Persian (proposed; needs owner review) |
|---|---|---|
| Category | AI Product & Decision Systems Studio | استودیوی محصول و سیستم‌های تصمیم مبتنی بر هوش مصنوعی |
| Positioning statement | Quantiviq designs and builds practical AI-powered products and decision systems that help organizations make better decisions, improve operations and turn complex problems into measurable outcomes. | کوانتی‌ویک محصولات و سیستم‌های تصمیم عملی مبتنی بر هوش مصنوعی طراحی و می‌سازد تا سازمان‌ها بهتر تصمیم بگیرند، عملیات خود را بهبود دهند و مسائل پیچیده را به نتایج قابل‌سنجش تبدیل کنند. |
| Tagline | Build better decisions into your business. | کسب‌وکاری بسازید که بهتر تصمیم می‌گیرد. |
| Short description | Applied AI. Product intelligence. Reliable systems. | هوش مصنوعی کاربردی. هوش محصول. سیستم‌های قابل‌اعتماد. |
| Header CTA | Start a conversation (kept from the current site; the brief's "Discuss a Project" becomes the hero button label) | شروع گفت‌وگو |

## 2. Why this positioning (evidence)

| Observation | Evidence | Consequence |
|---|---|---|
| The current lead message is a thesis about organizations, not an offer to a buyer | H1 "Organizations should think. Not just operate."; first CTAs open tools | A visitor must infer the service. Replace the lead; keep the thesis as the "point of view" section |
| The company already speaks in three registers — strategy, decision systems, engineering | Four service paths, 8-layer system, 4 case studies, 20 articles | The three pillars are a regrouping of existing strengths, not new promises |
| The strongest differentiator is honesty about evidence | Lifecycle + verification registry; "not a shipped product" labels; retired projects kept public | Lead with "evidence first" instead of "AI-native" |

## 3. Audiences (in priority order)

1. CEOs, COOs and business leaders with an expensive operational or decision problem.
2. Chief Product Officers, Heads of Product and Product Directors needing product strategy, monetization or AI product expertise.
3. Technology leaders needing a partner to validate and build an AI-enabled system.
4. Founders needing discovery, architecture and a path from idea to working product.

Not addressed: "AI solutions for every industry", job seekers, tool shoppers. The current hiring pitch on `/leadership` and the contact form moves behind an owner decision (section 9).

## 4. Three pillars and the assets behind them

```mermaid
flowchart LR
  subgraph P1["Pillar 1 · AI & Decision Intelligence"]
    a1["Service: AI Opportunity Diagnostic"]
    a2["Solutions: Enterprise AI · Commerce Intelligence"]
    a3["Mind · Lab"]
  end
  subgraph P2["Pillar 2 · Product Strategy & Transformation"]
    b1["Service: Rebuild One Function"]
    b2["Service: AI Transformation Partnership"]
    b3["Solutions: Sales · Finance & Cash · Operations · CX"]
    b4["Method"]
  end
  subgraph P3["Pillar 3 · AI Product Engineering"]
    c1["Service: Agent & Intelligence Infrastructure"]
    c2["System architecture (8 layers)"]
    c3["Case studies: Phoenix · Smart Trader · Router · UEA · Bandpass · Credence"]
  end
  H["Homepage: problem → pillars → method → work → point of view → founder → CTA"] --> P1 & P2 & P3
```

| Pillar | Who it is for | Problems | Typical outputs | Existing assets reused | Evidence shown |
|---|---|---|---|---|---|
| **AI & Decision Intelligence** | Leaders who suspect AI could improve a decision but lack a validated use case | Unclear opportunities; unproven systems | Opportunity assessment, decision-support prototype, evaluation design | AI Opportunity Diagnostic; 17 solutions in Customer Experience / Enterprise AI / Commerce Intelligence; Mind; Lab | Phoenix (negative result), Lab, Mind |
| **Product Strategy & Transformation** | Product and operations leaders | Disconnected workflows; unclear priorities | Product strategy, roadmap, operating model, measurement plan | Rebuild One Function; AI Transformation Partnership; 23 solutions in Sales, Finance & Cash, Operations, Customer Experience; Method | Articles on operating models, value and cost; Smart Trader |
| **AI Product Engineering** | Technology leaders and founders | Prototypes that are not products | Working prototype, integrations, evaluation harness, observability | Agent & Intelligence Infrastructure; System page | Router, UEA, Bandpass, Credence |

Per the brief `2.3 the pillar lists are strategic focus, not a promise that every listed service is for sale. **No "what is included / not included" list goes live before the owner confirms deliverability** (claims O-3).

## 5. Voice and terminology

Adopted in full from brief `3. Additions from the audit:

| Replace | With | Where |
|---|---|---|
| "AI transformation" as a catch-all | The specific work: product strategy, decision systems, workflow redesign, AI product engineering | 6 article titles, 1 service path, topic hubs |
| "AI-native organization" as the lead | A point of view in section 6 of the homepage | Hero |
| "Solutions" (nav label) | "What We Do" | Header, footer, mobile sheet |
| "Evidence" / "Proof" / "Built systems" (three labels) | "Work" | Header, breadcrumbs |
| "Knowledge" (nav label) | "Insights" | Header, footer |
| Star counts | Nothing | Journey, GitHub cards |

**Company or person.** Company pages use "Quantiviq" in the third person (the current site already does). First person appears only in founder-authored notes and the journey. "We" is not used until the owner confirms it represents the operating company (brief `3.2 rule 10).

## 6. Founder story

Frame: *product leadership grounded in business and technology.* The company page leads; the founder page proves. Only claims marked Approved in `docs/claims-register.md` are used. If F-4 is not confirmed, the founder section falls back to the verified sentence already live ("product leadership, marketplace operations and building AI systems").

## 7. Visual identity

**Decision: keep the existing identity.** The owner froze the visual identity during the 2026-11-30 release, and the brief's `13.2 says to use the existing brand if it is strong and consistent. The audit found no structural visual defect: 0 overflow at 8 widths, contrast failures on 2–6% of text nodes (one caret, one label to confirm). The brief's suggested palette and type family are therefore **not** adopted by default.

What changes is hierarchy and emphasis, not the brand:

- Hero: headline, one sentence, two actions; the existing signature system visual is reused, no new illustration or animation library.
- Navigation: five groups become four items plus the CTA.
- Cards, forms and article headers get shared components with the current tokens.

Reopening the identity is an owner decision (section 9).

## 8. Persian

- English is primary; Persian stays in exact parity for every localized change (135/135 today).
- Translate meaning: the tagline above reads "build a business that decides better", not a literal "build decisions into".
- Pillar names: «هوش مصنوعی و هوش تصمیم» · «استراتژی محصول و تحول» · «مهندسی محصول مبتنی بر هوش مصنوعی». Navigation: «کارهایی که انجام می‌دهیم» · «نمونه‌کارها» · «تحلیل‌ها» · «درباره».
- Dates, numerals and forms stay localized; Persian digits are kept in body copy as today.
- Every new Persian string is marked *needs owner review* until a native reader signs it off.

## 9. Decisions for the owner

| # | Decision | Recommended default |
|---|---|---|
| D1 | Founder copy: confirm F-2 to F-4 (headline, marketplaces, online grocery, retail media) and whether employers may be named | Publish only the verified sentence until confirmed |
| D2 | Hiring pitch: remove "Hiring / executive role" from the company contact form and retarget `/leadership` to clients? | Remove from the company flow; keep a private route for recruiting conversations |
| D3 | Third homepage case-study card: "Brain" (owner-attested, no repository) or Free Best Router (publicly verifiable)? | Router; Brain as an attested card on the Work page |
| D4 | Visual identity: keep frozen (recommended) or reopen with the brief's palette and type? | Keep |
| D5 | Phoenix: relabel the count as owner-attested, or publish a sanitized count artifact to the repository first? | Publish the artifact, then keep "publicly verifiable" |
