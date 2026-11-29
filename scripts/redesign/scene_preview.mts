// ASCII preview of the scene generators (eyes for a text-only reviewer).
const mod: any = await import('../../src/components/living/scene/geometry.ts');
const G: any = mod.buildScene ? mod : (mod.default ?? mod['module.exports']);
const { buildScene, PLANE_W, PLANE_H, LAYER_ORDER } = G as typeof import('../../src/components/living/scene/geometry.ts');
const concept = process.argv[2] || 'strata';
const seed = Number(process.argv[3] || 20261129);
const g = buildScene(concept, seed);
const cols = 96, cw = PLANE_W / cols, ch = cw * 2.1, rows = Math.round(PLANE_H / ch);
const grid = new Float32Array(cols * rows);
for (const s of g.segments) {
  const n = Math.max(1, Math.ceil(Math.hypot(s.x2 - s.x1, s.y2 - s.y1) / (cw * 0.5)));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const cx = Math.floor((s.x1 + (s.x2 - s.x1) * t) / cw), cy = Math.floor((s.y1 + (s.y2 - s.y1) * t) / ch);
    if (cx >= 0 && cx < cols && cy >= 0 && cy < rows) grid[cy * cols + cx] += s.w * s.a * 0.12;
  }
}
for (const nd of g.nodes) {
  const cx = Math.floor(nd.x / cw), cy = Math.floor(nd.y / ch);
  if (cx >= 0 && cx < cols && cy >= 0 && cy < rows) grid[cy * cols + cx] += nd.r * nd.a * 0.6;
}
const ramp = ' .:-=+*#%@';
let out = '';
const max = Math.max(...grid);
for (let y = 0; y < rows; y++) {
  let line = '';
  for (let x = 0; x < cols; x++) {
    const v = Math.min(1, Math.log1p(grid[y * cols + x]) / Math.log1p(max));
    line += ramp[Math.min(ramp.length - 1, Math.floor(v * (ramp.length - 1)))];
  }
  // anchors override
  for (const [i, k] of LAYER_ORDER.entries()) {
    const a = g.anchors[k];
    if (Math.floor(a.y / ch) === y) line = line.slice(0, Math.floor(a.x / cw)) + String(i + 1) + line.slice(Math.floor(a.x / cw) + 1);
  }
  out += line + '\n';
}
const tips = g.nodes.filter((n) => n.kind === 'tip').length, joints = g.nodes.filter((n) => n.kind === 'joint').length;
const perLayer = {};
for (const s of g.segments) perLayer[s.layer ?? 'trunk'] = (perLayer[s.layer ?? 'trunk'] || 0) + 1;
console.log(out);
console.log(JSON.stringify({ concept, seed, segments: g.segments.length, nodes: g.nodes.length, tips, joints, perLayer, anchors: Object.fromEntries(LAYER_ORDER.map((k) => [k, [Math.round(g.anchors[k].x), Math.round(g.anchors[k].y)]])) }));
