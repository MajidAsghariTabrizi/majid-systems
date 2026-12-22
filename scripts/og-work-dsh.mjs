/** Per-page social card for /work/dsh-workbench-context (2026-12-22).
 *  Uses the same renderer as scripts/make-signature-og.mjs — the one bundled with Next —
 *  and the same palette (ink #542b3a on paper #f5f1e9). Writes 1200×630 to
 *  public/og/work/dsh-workbench-context.png. No network, no third-party service. */
import { createElement as h } from 'react';
import { readFile, writeFile, unlink, mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';

// Next 14's bundled renderer joins file URLs with path.join, which is invalid
// on Windows. Resolve its three local resources in an ephemeral module.
// The installed package and application dependencies are never modified.
const compiled = fileURLToPath(new URL('../node_modules/next/dist/compiled/@vercel/og/index.node.js', import.meta.url));
let renderer = await readFile(compiled, 'utf8');
for (const asset of ['noto-sans-v27-latin-regular.ttf', 'yoga.wasm', 'resvg.wasm']) {
  renderer = renderer.replace(`fileURLToPath(join(import.meta.url, "../${asset}"))`, JSON.stringify(join(dirname(compiled), asset)));
}
const temporary = join(tmpdir(), `quantiviq-og-renderer-${process.pid}.mjs`);
await writeFile(temporary, renderer);
const { ImageResponse } = await import(pathToFileURL(temporary).href);

const card = h('div', { style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', padding: '60px 72px', background: '#f5f1e9', color: '#542b3a' } },
  h('div', { style: { display: 'flex', alignItems: 'center', gap: 20, fontSize: 24, letterSpacing: 5 } },
    h('div', { style: { display: 'flex', width: 34, height: 34, border: '3px solid #542b3a', borderRadius: 6 } }), 'QUANTIVIQ'),
  h('div', { style: { display: 'flex', flexDirection: 'column', width: 980 } },
    h('div', { style: { fontSize: 58, fontWeight: 600, lineHeight: 1.1, letterSpacing: -2 } }, 'Which files should your coding agent read before it edits a function?'),
    h('div', { style: { fontSize: 24, lineHeight: 1.5, color: '#6c6065', marginTop: 26 } }, 'DSH Workbench Context — an independent MIT plugin for DeepSeek Harness. Recorded demo at commit 05ca857; six pinned field-probe cases.')),
  h('div', { style: { display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #bdada4', paddingTop: 20, fontSize: 18, color: '#6c6065' } },
    h('span', {}, 'quantiviq.xyz/work/dsh-workbench-context'), h('span', {}, 'RECORDED FIXTURE · RECORDED REPLAY')));

const response = new ImageResponse(card, { width: 1200, height: 630 });
const output = new URL('../public/og/work/dsh-workbench-context.png', import.meta.url);
await mkdir(dirname(fileURLToPath(output)), { recursive: true });
await writeFile(output, Buffer.from(await response.arrayBuffer()));
await unlink(temporary);
console.log('social card written:', fileURLToPath(output));
