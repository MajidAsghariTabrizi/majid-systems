import type { RepositoryStudy } from '@/content/open-source-projects';
import {
  DSH_BUDGETS,
  DSH_CASE_DISCLAIMER,
  DSH_CASE_STUDIES,
  DSH_FAQ,
  DSH_PAGE_LIMITS,
  DSH_PROBE_COMMIT,
  type DshCaseBadge,
} from '@/content/dsh-workbench-context-cases';
import {
  DEMO_COMPARE_COMMANDS,
  DEMO_FIXTURE,
  DEMO_INSTALL_COMMANDS,
  DEMO_STRINGS,
  DSH_LINKS,
} from '@/content/dsh-workbench-context-demo';
import { DshCopyBlock } from '@/components/work/DshCopyBlock';
import { DshDemo } from '@/components/work/DshDemo';

/**
 * The extra sections /work/dsh-workbench-context carries on top of the shared repository-study
 * template (2026-12-22): the recorded demo, the copyable install commands, the repository and
 * star CTAs, the limits of this page, the README's own FAQ and the six pinned field-probe cases.
 *
 * Server component: the interactive part is <DshDemo /> (a client island) and each command
 * block is <DshCopyBlock />. The page stays in the English-only shared tree; the demo carries
 * its own EN/FA toggle.
 */

const CHIP: Record<DshCaseBadge, string> = {
  HIT: 'chip-ok',
  'HIT WITH CAP': 'chip-warn',
  'MISS AT 05ca857': 'chip-disputed',
  'FIXED IN v0.1.0': 'chip-path',
};

const T = DEMO_STRINGS.en;

export function DshWorkbenchSections({ study }: { study: RepositoryStudy }) {
  return (
    <>
      <DshDemo />

      <section id="install" style={{ paddingTop: '2rem' }}>
        <div className="container-wide">
          <span className="eyebrow">Install</span>
          <h2>Run the demo, or add the plugin to a DeepSeek Harness profile</h2>
          <p style={{ maxWidth: '74ch' }}>
            Node.js 22 or newer. The offline demo needs no install step, no dependencies and no
            credentials. The package is not on npm yet at the time of writing, so the plugin itself
            is packed from a clone and added to a profile — the two lines below are the README’s own
            commands, and <a href={DSH_LINKS.installGuide} target="_blank" rel="noopener noreferrer">docs/install.md</a>{' '}
            walks the rest, including registering the bundle.
          </p>

          <h3>The three demo commands</h3>
          <DshCopyBlock
            text={DEMO_COMPARE_COMMANDS}
            fixture={DEMO_FIXTURE.fixtureSha}
            copyLabel={T.copyCommands}
            copiedLabel={T.copied}
            unavailableLabel={T.copyUnavailable}
            copiedLive={T.copiedLive}
            unavailableLive={T.copyUnavailableLive}
          />

          <h3>Install into a profile</h3>
          <DshCopyBlock
            text={DEMO_INSTALL_COMMANDS}
            fixture={DEMO_FIXTURE.fixtureSha}
            copyLabel="Copy the two install lines"
            copiedLabel={T.copied}
            unavailableLabel={T.copyUnavailable}
            copiedLive="The two install lines are on your clipboard."
            unavailableLive={T.copyUnavailableLive}
          />

          <div className="hero-actions" style={{ marginTop: '1.5rem' }}>
            <a
              className="btn btn-primary"
              href={DSH_LINKS.repository}
              target="_blank"
              rel="noopener noreferrer"
            >
              View the repository on GitHub <span className="arrow" aria-hidden>↗</span>
            </a>
            <a
              className="btn"
              href={DSH_LINKS.star}
              target="_blank"
              rel="noopener noreferrer"
            >
              {T.starCta} <span className="arrow" aria-hidden>↗</span>
            </a>
            <a
              className="btn"
              href={DSH_LINKS.fieldNotes}
              target="_blank"
              rel="noopener noreferrer"
            >
              Field notes, pinned at the production commit <span className="arrow" aria-hidden>↗</span>
            </a>
          </div>
          <p className="section-num" style={{ margin: '0.75rem 0 0' }}>
            <a href={DSH_LINKS.release} target="_blank" rel="noopener noreferrer">Release v0.1.0</a> was published on
            2026-12-22 with the installable tarball and its SHA-256. No npm package exists at the time of writing, so
            the plugin is installed from that tarball or from a clone.
          </p>
        </div>
      </section>

      <section id="limits-demo" style={{ paddingTop: '2rem' }}>
        <div className="container-wide">
          <span className="eyebrow">Limits</span>
          <h2>Limitations of this page</h2>
          <ul>
            {DSH_PAGE_LIMITS.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="faq" style={{ paddingTop: '2rem' }}>
        <div className="container-wide">
          <span className="eyebrow">FAQ</span>
          <h2>Questions the README answers in its own words</h2>
          <div style={{ display: 'grid', gap: '0.75rem', maxWidth: '84ch' }}>
            {DSH_FAQ.map((item) => (
              <details key={item.question} className="aside-card">
                <summary>{item.question}</summary>
                <p style={{ color: 'var(--fg-muted)', margin: '0.75rem 0 0' }}>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="cases" style={{ paddingTop: '2rem' }}>
        <div className="container-wide">
          <span className="eyebrow">Field probe</span>
          <h2>Six public repositories, one commit, two budgets</h2>
          <p style={{ maxWidth: '80ch' }}>
            One question per project — <em>what calls this symbol?</em> — asked at commit{' '}
            <code>{DSH_PROBE_COMMIT}</code> of the plugin, on the six pinned snapshots below.{' '}
            {DSH_BUDGETS} Both are excerpt bytes of returned evidence, not bytes scanned and not
            model input. Two misses and one duplicate-row finding were fixed in v0.1.0; the badge on
            each card says which state the numbers describe.
          </p>
          <p style={{ maxWidth: '80ch' }}>{DSH_CASE_DISCLAIMER}</p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
              gap: '1rem',
              marginTop: '1.25rem',
            }}
          >
            {DSH_CASE_STUDIES.map((c) => (
              <article className="aside-card" key={c.id} data-case={c.id}>
                <h3 style={{ margin: 0 }}>
                  {c.project} <span className="section-num">@{c.commit}</span>
                </h3>
                <p className="section-num" style={{ margin: '0.35rem 0 0.75rem' }}>
                  anchor <code>{c.anchor}</code> · symbol <code>{c.symbol}</code>
                </p>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  {c.badges.map((b) => (
                    <span key={b} className={`chip ${CHIP[b]}`} data-case-badge={b}>
                      {b}
                    </span>
                  ))}
                </div>
                <div className="meta-row">
                  <span className="meta-label">4 files / 4,000 bytes</span>
                  <span className="meta-value">
                    {c.budgetA.files} files, {c.budgetA.bytes.toLocaleString('en-US')} B
                    {c.budgetA.note ? ` · ${c.budgetA.note}` : ''}
                  </span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">8 files / 8,000 bytes</span>
                  <span className="meta-value">
                    {c.budgetB.files} files, {c.budgetB.bytes.toLocaleString('en-US')} B
                    {c.budgetB.note ? ` · ${c.budgetB.note}` : ''}
                  </span>
                </div>
                <p style={{ margin: '0.75rem 0 0.25rem' }}>
                  <strong>Where it is in that snapshot</strong>
                </p>
                <ul style={{ margin: 0 }}>
                  {c.expected.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
                <p style={{ margin: '0.75rem 0 0' }}>{c.returned}</p>
                {c.afterV010 ? (
                  <p style={{ margin: '0.5rem 0 0' }}>
                    <strong>v0.1.0:</strong> {c.afterV010}
                  </p>
                ) : null}
                <p style={{ margin: '0.75rem 0 0', color: 'var(--fg-muted)' }}>{c.lesson}</p>
                <p className="section-num" style={{ margin: '0.75rem 0 0' }}>
                  {DSH_CASE_DISCLAIMER}
                </p>
              </article>
            ))}
          </div>

          <p className="section-num" style={{ marginTop: '1rem' }}>
            Recorded at commit {DSH_PROBE_COMMIT}; fix results read at the production commit of the
            README quoted on this page. Re-run the probe to check your own revision.
          </p>
        </div>
      </section>
    </>
  );
}
