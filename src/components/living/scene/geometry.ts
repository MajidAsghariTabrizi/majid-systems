/**
 * Quantiviq — living-system scene geometry (deterministic, dependency-free).
 *
 * The tree is generated from a seed, never drawn by hand or copied: the same
 * function runs in the browser (WebGL scene) and in the offline renderer that
 * produces the static poster, so poster, pulses and the seven layer anchors
 * always share one coordinate plane.
 *
 * Plane: width 1000 units, height 1000 / ASPECT. Every coordinate is normalised
 * by the renderer, so the scene scales to any box with the same aspect ratio.
 */

export type LayerKey = 'design' | 'workflows' | 'runtime' | 'router' | 'brain' | 'tools' | 'learning';
export const LAYER_ORDER: LayerKey[] = ['design', 'workflows', 'runtime', 'router', 'brain', 'tools', 'learning'];
export type Concept = 'strata' | 'lattice' | 'stroke';

export const ASPECT = 0.75; // width / height of the scene plane (3:4)
export const PLANE_W = 1000;
export const PLANE_H = PLANE_W / ASPECT;
export const GROUND = 1150;

export type Segment = { x1: number; y1: number; x2: number; y2: number; w: number; a: number; z: number; sway: number; g: number; layer: LayerKey | null };
export type Node = { x: number; y: number; r: number; a: number; phase: number; layer: LayerKey | null; kind: 'tip' | 'joint' | 'anchor' | 'root' };
export type PulsePath = { pts: Array<[number, number]>; layer: LayerKey; length: number };
export type Anchor = { x: number; y: number };
export type SceneGeometry = { segments: Segment[]; nodes: Node[]; paths: PulsePath[]; anchors: Record<LayerKey, Anchor> };

/** mulberry32 — small, fast, deterministic. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(bx - ax, by - ay);

const CROWN_TOP = 150;
const CROWN_BASE = 740;

type Tip = { x: number; y: number; z: number; depth: number; chain: Array<{ x: number; y: number; pts: Array<[number, number]> }> };

/** Split the polyline of every segment into a width-tapered run of segments. */
function emit(segments: Segment[], pts: Array<[number, number]>, w0: number, w1: number, a: number, z: number, sway: number, g: number, layer: LayerKey | null) {
  for (let i = 0; i < pts.length - 1; i++) {
    const t0 = i / (pts.length - 1);
    segments.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], w: lerp(w0, w1, t0), a, z, sway, g: Math.min(1, g + t0 * 0.04), layer });
  }
}

/**
 * Shared finishing pass: seven equal-height bands over the crown that actually
 * grew, one anchor per band (alternating sides), pulse paths ground → anchor.
 */
function finalise(tips: Tip[], segments: Segment[], nodes: Node[]): Pick<SceneGeometry, 'anchors' | 'paths'> {
  const ys = tips.map((t) => t.y);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);
  const span = yMax - yMin || 1;
  const bandOf = (y: number) => Math.min(6, Math.max(0, Math.floor(((yMax - y) / span) * 7)));
  for (const s of segments) {
    const my = (s.y1 + s.y2) / 2;
    if (my < GROUND - 5 && my <= yMax + 12) s.layer = LAYER_ORDER[bandOf(my)];
  }
  for (const n of nodes) if ((n.kind === 'tip' || n.kind === 'joint') && n.y <= yMax + 12) n.layer = LAYER_ORDER[bandOf(n.y)];

  const anchors = {} as Record<LayerKey, Anchor>;
  LAYER_ORDER.forEach((key, i) => {
    const side = i % 2 ? 1 : -1;
    const hi = yMax - span * (i / 7) + 24;
    const lo = yMax - span * ((i + 1) / 7) - 24;
    const inBand = tips.filter((t) => t.y >= lo && t.y <= hi);
    const onSide = inBand.filter((t) => (side < 0 ? t.x < 520 : t.x > 480));
    const pool = onSide.length ? onSide : inBand.length ? inBand : tips;
    // the anchor tip: the band member closest to the band's outer quarter
    const target = { x: 500 + side * 300, y: (lo + hi) / 2 };
    let best = pool[0];
    for (const t of pool) if (dist(t.x, t.y, target.x, target.y) < dist(best.x, best.y, target.x, target.y)) best = t;
    anchors[key] = { x: best.x, y: best.y };
    nodes.push({ x: best.x, y: best.y, r: 3.4, a: 1, phase: i * 0.9, layer: key, kind: 'anchor' });
  });

  const paths: PulsePath[] = LAYER_ORDER.map((key) => {
    const a = anchors[key];
    let best: Tip | null = null;
    for (const t of tips) if (!best || dist(t.x, t.y, a.x, a.y) < dist(best.x, best.y, a.x, a.y)) best = t;
    const pts: Array<[number, number]> = [[500, GROUND]];
    for (const b of best!.chain) for (const p of b.pts) pts.push(p);
    let length = 0;
    for (let k = 1; k < pts.length; k++) length += dist(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1]);
    return { pts, layer: key, length };
  });
  return { anchors, paths };
}

/**
 * Concept A — "Seven strata". A broad deciduous tree in elevation: a tapered
 * trunk, a dome-shaped crown built by space-filling recursion inside an
 * envelope, a root fan below the ground line. Each layer owns a band of the
 * crown; its anchor is a tip in that band, alternating sides.
 */
export function strata(seed: number): SceneGeometry {
  const r = rng(seed);
  const segments: Segment[] = [];
  const nodes: Node[] = [];
  const maxHalf = 440;
  const ground = GROUND;

  const envelope = (y: number, side: number) => {
    const t = (CROWN_BASE - y) / (CROWN_BASE - CROWN_TOP);
    const dome = Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, t), 2.3)), 0.62);
    const asym = 1 + 0.08 * Math.sin(t * 3.1 + side * 1.7) + 0.05 * (r() - 0.5);
    return maxHalf * dome * asym;
  };

  // Roots: a fan of strands below the ground line.
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : -1;
    const spread = (0.35 + r() * 0.65) * side;
    const len = 120 + r() * 120;
    const pts: Array<[number, number]> = [];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      pts.push([500 + spread * len * t + (r() - 0.5) * 18 * t, ground + len * 0.55 * t + (r() - 0.5) * 10]);
    }
    emit(segments, pts, 9, 1.2, 0.55, 0, 0.05, 0.02 + 0.06 * (i / 9), 'design');
  }
  nodes.push({ x: 500, y: ground, r: 4.2, a: 0.9, phase: 0, layer: 'design', kind: 'root' });

  // Trunk: a gently curved tapered spine.
  const trunkPts: Array<[number, number]> = [];
  const lean = (r() - 0.5) * 40;
  for (let k = 0; k <= 10; k++) {
    const t = k / 10;
    trunkPts.push([500 + lean * t * t + Math.sin(t * 4.2) * 7 * t, ground - (ground - CROWN_BASE + 10) * t]);
  }
  emit(segments, trunkPts, 19, 11, 0.95, 0, 0.02, 0, null);

  // Crown: recursive branching inside the envelope.
  const tips: Tip[] = [];
  type Branch = { x: number; y: number; z: number; ang: number; len: number; w: number; depth: number; g: number; pts: Array<[number, number]> };
  const grow = (b: Branch, chain: Array<{ x: number; y: number; pts: Array<[number, number]> }>) => {
    const ch = [...chain, b];
    if (b.depth >= 10 || b.len < 11) {
      tips.push({ x: b.x, y: b.y, z: b.z, depth: b.depth, chain: ch });
      return;
    }
    const kids = b.depth < 2 ? 3 : b.depth < 6 ? (r() < 0.5 ? 3 : 2) : r() < 0.2 ? 1 : 2;
    for (let i = 0; i < kids; i++) {
      const spread = (0.52 + r() * 0.34) * (kids === 1 ? 0 : 1);
      const dir = kids === 1 ? (r() < 0.5 ? -1 : 1) : i / (kids - 1) - 0.5;
      const ang = b.ang + dir * spread * 2 + (r() - 0.5) * 0.22;
      const up = -Math.PI / 2 + (r() - 0.5) * 0.5;
      const blend = 0.1 + b.depth * 0.025;
      // pull toward the crown centre a little, so tips fill the volume instead of riding the rim
      const toCenter = Math.atan2(440 - b.y, 500 - b.x);
      const pull = 0.13 + 0.03 * b.depth;
      const a1 = Math.atan2(Math.sin(ang) * (1 - pull) + Math.sin(toCenter) * pull, Math.cos(ang) * (1 - pull) + Math.cos(toCenter) * pull);
      const a2 = Math.atan2(Math.sin(a1) * (1 - blend) + Math.sin(up) * blend, Math.cos(a1) * (1 - blend) + Math.cos(up) * blend);
      const len = b.len * (0.64 + r() * 0.12);
      let ex = b.x + Math.cos(a2) * len;
      let ey = b.y + Math.sin(a2) * len;
      const side = ex < 500 ? -1 : 1;
      const half = envelope(ey, side);
      if (Math.abs(ex - 500) > half) {
        // slide along the envelope instead of piercing it
        const over = Math.abs(ex - 500) - half;
        // spread the tips over the last 12% of the envelope so the rim does not pile up
        ex = 500 + side * half * (0.86 + r() * 0.12);
        ey = Math.min(CROWN_BASE - 4, ey + over * (0.25 + r() * 0.6));
      }
      const z = b.z * 0.6 + (r() - 0.5) * 0.8;
      const gNext = Math.min(1, b.g + len / 1900);
      const pts: Array<[number, number]> = [];
      const bend = (r() - 0.5) * len * 0.36;
      const nx = -Math.sin(a2);
      const ny = Math.cos(a2);
      for (let k = 0; k <= 4; k++) {
        const t = k / 4;
        const c = Math.sin(t * Math.PI) * bend;
        pts.push([lerp(b.x, ex, t) + nx * c, lerp(b.y, ey, t) + ny * c]);
      }
      const w1 = b.w * Math.pow(1 / Math.max(1, kids), 1 / 2.6);
      emit(segments, pts, b.w, w1, 0.2 + 0.17 * (1 - b.depth / 10), z, 0.04 + 0.16 * (b.depth / 10), gNext, null);
      const child: Branch = { x: ex, y: ey, z, ang: a2, len, w: w1, depth: b.depth + 1, g: gNext, pts };
      // reaching the ceiling ends the branch: no branching along the top rim
      if (ey < CROWN_TOP + 26) {
        ey = CROWN_TOP + 26 + r() * 40;
        tips.push({ x: ex, y: ey, z, depth: child.depth, chain: [...ch, child] });
      } else {
        grow(child, ch);
      }
    }
  };

  // Three main limbs from the trunk top.
  const top = trunkPts[10];
  for (let i = 0; i < 3; i++) {
    const ang = -Math.PI / 2 + (i - 1) * 0.62 + (r() - 0.5) * 0.1;
    const len = 220 + r() * 50;
    const ex = 500 + Math.cos(ang) * len;
    const ey = CROWN_BASE + Math.sin(ang) * len;
    const pts: Array<[number, number]> = [top, [lerp(top[0], ex, 0.5) + (r() - 0.5) * 10, lerp(top[1], ey, 0.5)], [ex, ey]];
    emit(segments, pts, 11, 8, 0.8, 0, 0.03, 0.1, null);
    grow({ x: ex, y: ey, z: (r() - 0.5) * 0.6, ang, len, w: 8, depth: 1, g: 0.1, pts }, []);
  }

  // Tips must terminate on the emitted branch, including ceiling-clamped runs.
  for (const tip of tips) {
    const end = tip.chain[tip.chain.length - 1]?.pts.at(-1);
    if (end) { tip.x = end[0]; tip.y = end[1]; }
  }

  // A shared ancestor has one joint sprite, regardless of its descendant count.
  const joints = new Set<string>();
  // Tip points and joints
  for (const t of tips) {
    nodes.push({ x: t.x, y: t.y, r: 0.9 + (1 - t.depth / 10) * 0.9, a: 0.3 + 0.3 * (1 - t.depth / 10), phase: r() * 6.28, layer: null, kind: 'tip' });
    const j = t.chain[t.chain.length - 3];
    if (j) {
      const phase = r() * 6.28;
      const key = j.x.toFixed(4) + ':' + j.y.toFixed(4);
      if (!joints.has(key)) {
        joints.add(key);
        nodes.push({ x: j.x, y: j.y, r: 1.6, a: 0.5, phase, layer: null, kind: 'joint' });
      }
    }
  }

  const rest = finalise(tips, segments, nodes);
  const scene = { segments, nodes, ...rest };
  for (const path of scene.paths) path.pts = [...trunkPts, ...path.pts.slice(1)];
  // Keep the original branching identity: open the crown vertically, shorten
  // the bare trunk, and give the root fan a firmer base without extra geometry.
  const project = (x: number, y: number): [number, number] => [
    y > GROUND ? 500 + (x - 500) * 1.25 : x,
    y <= CROWN_BASE ? y * 810 / CROWN_BASE : y <= GROUND ? 810 + (y - CROWN_BASE) * (GROUND - 810) / (GROUND - CROWN_BASE) : y,
  ];
  for (const segment of segments) {
    [segment.x1, segment.y1] = project(segment.x1, segment.y1);
    [segment.x2, segment.y2] = project(segment.x2, segment.y2);
  }
  for (const node of nodes) [node.x, node.y] = project(node.x, node.y);
  for (const anchor of Object.values(scene.anchors)) [anchor.x, anchor.y] = project(anchor.x, anchor.y);
  for (const path of scene.paths) {
    path.pts = path.pts.map(([x, y]) => project(x, y));
    path.length = path.pts.slice(1).reduce((sum, p, i) => sum + dist(path.pts[i][0], path.pts[i][1], p[0], p[1]), 0);
  }
  return scene;
}

/**
 * Concept B — "Lattice". The organization as a directed lattice: seven tiers
 * of nodes (1, 2, 4, 7, 11, 16, 22) rising from one root, joined by curved
 * filaments. A tree read as a system of decisions rather than a plant.
 */
export function lattice(seed: number): SceneGeometry {
  const r = rng(seed);
  const segments: Segment[] = [];
  const nodes: Node[] = [];
  const counts = [1, 2, 4, 7, 11, 16, 22];
  const top = 190;
  const base = 1130;
  type L = { x: number; y: number; z: number; parent: number };
  const tiers: L[][] = [];
  counts.forEach((n, i) => {
    const y = base - (base - top) * Math.pow(i / 6, 0.92);
    const half = 60 + 380 * Math.pow(i / 6, 1.25);
    const row: L[] = [];
    for (let k = 0; k < n; k++) {
      const u = n === 1 ? 0.5 : (k + 0.5) / n;
      const x = 500 + (u - 0.5) * 2 * half + (r() - 0.5) * 26;
      const yy = y + (r() - 0.5) * 44;
      let parent = -1;
      if (n > 1) {
        const above = tiers[i - 1];
        const order = above.map((q, qi) => ({ qi, d: Math.abs(q.x - x) })).sort((a, b) => a.d - b.d);
        parent = order[r() < 0.22 && order.length > 1 ? 1 : 0].qi;
      }
      row.push({ x, y: yy, z: (r() - 0.5) * 1.6, parent });
    }
    tiers.push(row);
  });
  tiers.forEach((row, i) => {
    row.forEach((n, k) => {
      const layer = LAYER_ORDER[i];
      if (i > 0) {
        const p = tiers[i - 1][n.parent];
        const mx = (p.x + n.x) / 2 + (n.x - p.x) * 0.1 + (r() - 0.5) * 40;
        const my = (p.y + n.y) / 2;
        const pts: Array<[number, number]> = [];
        for (let s = 0; s <= 6; s++) {
          const t = s / 6;
          pts.push([(1 - t) * (1 - t) * p.x + 2 * (1 - t) * t * mx + t * t * n.x, (1 - t) * (1 - t) * p.y + 2 * (1 - t) * t * my + t * t * n.y]);
        }
        for (let s = 0; s < pts.length - 1; s++) {
          segments.push({ x1: pts[s][0], y1: pts[s][1], x2: pts[s + 1][0], y2: pts[s + 1][1], w: 7 - i * 0.75, a: 0.35 + i * 0.03, z: n.z, sway: 0.03 + i * 0.012, g: i / 7 + (s / 6) / 7, layer });
        }
        if (k < row.length - 1 && r() < 0.45) {
          const q = row[k + 1];
          segments.push({ x1: n.x, y1: n.y, x2: q.x, y2: q.y, w: 2, a: 0.16, z: n.z, sway: 0.03, g: i / 7 + 0.1, layer });
        }
      }
      nodes.push({ x: n.x, y: n.y, r: 7.5 - i * 0.75, a: 0.85, phase: r() * 6.28, layer, kind: i === 0 ? 'root' : 'tip' });
    });
  });
  const anchors = {} as Record<LayerKey, Anchor>;
  LAYER_ORDER.forEach((key, i) => {
    const side = i % 2 ? 1 : -1;
    const row = tiers[i];
    const cand = row.filter((n) => (side < 0 ? n.x < 500 : n.x > 500));
    const pick = (cand.length ? cand : row)[Math.floor((cand.length || row.length) / 2)];
    anchors[key] = { x: pick.x, y: pick.y };
    nodes.push({ x: pick.x, y: pick.y, r: 3.6, a: 1, phase: i, layer: key, kind: 'anchor' });
  });
  const paths: PulsePath[] = LAYER_ORDER.map((key, i) => {
    const pts: Array<[number, number]> = [];
    let k = tiers[i].findIndex((n) => n.x === anchors[key].x && n.y === anchors[key].y);
    for (let t = i; t >= 0; t--) {
      const n = tiers[t][k];
      pts.unshift([n.x, n.y]);
      k = n.parent;
    }
    let length = 0;
    for (let s = 1; s < pts.length; s++) length += dist(pts[s - 1][0], pts[s - 1][1], pts[s][0], pts[s][1]);
    return { pts, layer: key, length };
  });
  return { segments, nodes, paths, anchors };
}

/**
 * Concept C — "One stroke". The whole tree is a single continuous line that
 * walks every branch out and back (the return pass is drawn thinner, like a
 * pen lifting), so the scene can literally draw itself from the root.
 */
export function stroke(seed: number): SceneGeometry {
  const r = rng(seed + 11);
  const segments: Segment[] = [];
  const nodes: Node[] = [];
  const ground = GROUND;
  type P = { x: number; y: number; w: number };
  type Step = [P, P, boolean];
  const tips: Tip[] = [];
  const walk = (x: number, y: number, ang: number, len: number, w: number, depth: number, chain: Array<{ x: number; y: number; pts: Array<[number, number]> }>): Step[] => {
    // stay inside the same dome the other concepts use
    const t = Math.max(0, (CROWN_BASE - y) / (CROWN_BASE - CROWN_TOP));
    const half = 430 * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, t), 2.3)), 0.62);
    const pull = 0.22;
    const a0 = Math.atan2(Math.sin(ang) * (1 - pull) - pull, Math.cos(ang) * (1 - pull));
    let a1 = a0;
    let ex = x + Math.cos(a1) * len;
    let ey = y + Math.sin(a1) * len;
    // reflect off the envelope instead of clamping, so no chord is ever drawn
    for (let k = 0; k < 3 && Math.abs(ex - 500) > half; k++) {
      a1 = Math.PI - a1;
      ex = x + Math.cos(a1) * len;
      ey = y + Math.sin(a1) * len;
    }
    ey = Math.min(CROWN_BASE - 4, Math.max(CROWN_TOP + 8, ey));
    const out: Step[] = [[{ x, y, w }, { x: ex, y: ey, w: w * 0.76 }, true]];
    const pts: Array<[number, number]> = [[x, y], [ex, ey]];
    const ch = [...chain, { x: ex, y: ey, pts }];
    if (depth >= 9 || len < 14) {
      tips.push({ x: ex, y: ey, z: 0, depth, chain: ch });
    } else {
      const kids = depth < 2 ? 3 : r() < 0.28 ? 1 : 2;
      for (let i = 0; i < kids; i++) {
        const a = ang + (kids === 1 ? (r() < 0.5 ? -0.5 : 0.5) : (i / (kids - 1) - 0.5) * 1.9) + (r() - 0.5) * 0.5;
        out.push(...walk(ex, ey, a, len * (0.62 + r() * 0.2), w * Math.pow(1 / kids, 1 / 2.6), depth + 1, ch));
        out.push([{ x: ex, y: ey, w: w * 0.76 }, { x: ex, y: ey, w: w * 0.76 }, false]);
      }
    }
    out.push([{ x: ex, y: ey, w: w * 0.76 }, { x, y, w }, false]);
    return out;
  };
  const steps = walk(500, ground, -Math.PI / 2, 300, 22, 0, []);
  const total = steps.length;
  steps.forEach(([a, b, fwd], i) => {
    if (Math.hypot(b.x - a.x, b.y - a.y) < 0.5) return;
    segments.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, w: fwd ? a.w : 1.4, a: fwd ? 0.9 : 0.22, z: 0, sway: 0.05, g: i / total, layer: null });
  });
  for (const t of tips) nodes.push({ x: t.x, y: t.y, r: 1.4, a: 0.5, phase: r() * 6.28, layer: null, kind: 'tip' });
  nodes.push({ x: 500, y: ground, r: 4.2, a: 0.9, phase: 0, layer: 'design', kind: 'root' });
  const rest = finalise(tips, segments, nodes);
  return { segments, nodes, ...rest };
}

export function buildScene(concept: Concept, seed = 20261129): SceneGeometry {
  if (concept === 'lattice') return lattice(seed);
  if (concept === 'stroke') return stroke(seed);
  return strata(seed);
}
