import test from 'node:test';
import assert from 'node:assert/strict';
import { buildScene, LAYER_ORDER, PLANE_H, PLANE_W } from '../src/components/living/scene/geometry';

const scene = buildScene('strata');
const pointKey = (x: number, y: number) => `${x.toFixed(4)}:${y.toFixed(4)}`;
const endpoints = new Set(scene.segments.flatMap(s => [pointKey(s.x1, s.y1), pointKey(s.x2, s.y2)]));

test('living symbol tips and interactive anchors terminate on visible branches', () => {
  for (const node of scene.nodes.filter(n => n.kind === 'tip' || n.kind === 'anchor')) {
    assert.ok(endpoints.has(pointKey(node.x, node.y)), `Detached ${node.kind} at ${node.x},${node.y}`);
  }
  for (const key of LAYER_ORDER) {
    const anchor = scene.anchors[key];
    assert.ok(anchor.x > 0 && anchor.x < PLANE_W && anchor.y > 0 && anchor.y < PLANE_H);
    const path = scene.paths.find(p => p.layer === key)!;
    const end = path.pts.at(-1)!;
    assert.equal(pointKey(...end), pointKey(anchor.x, anchor.y));
    const length = path.pts.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - path.pts[i][0], p[1] - path.pts[i][1]), 0);
    assert.ok(Math.abs(length - path.length) < 0.001);
  }
});

test('living symbol draws each shared joint only once', () => {
  const joints = scene.nodes.filter(n => n.kind === 'joint');
  assert.equal(new Set(joints.map(n => pointKey(n.x, n.y))).size, joints.length);
});

test('living symbol and fallback geometry remain deterministic', () => {
  assert.deepEqual(buildScene('strata'), scene);
  for (const s of scene.segments) {
    assert.ok([s.x1, s.x2, s.y1, s.y2, s.w].every(Number.isFinite));
    assert.ok(s.x1 >= 0 && s.x1 <= PLANE_W && s.y1 >= 0 && s.y1 <= PLANE_H);
  }
});
