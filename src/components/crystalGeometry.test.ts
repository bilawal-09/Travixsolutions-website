import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CRYSTAL_SHARDS,
  RING_ORBIT_CONFIGS,
  computeCrystalRotation,
  computeFloatOffset,
  computeRingRotation,
  createCrystalGeometry,
  createSculptedRingGeometry,
} from './crystalGeometry';

test('crystal cluster geometry produces finite non-indexed faceted normals', () => {
  for (const shard of CRYSTAL_SHARDS) {
    const geo = createCrystalGeometry(shard);
    const pos = geo.getAttribute('position');
    const norm = geo.getAttribute('normal');
    assert.ok(pos.count > 0);
    assert.equal(pos.count, norm.count);
    for (let i = 0; i < pos.count; i++) {
      assert.ok(Number.isFinite(pos.getX(i)));
      assert.ok(Number.isFinite(pos.getY(i)));
      assert.ok(Number.isFinite(pos.getZ(i)));
      assert.ok(Number.isFinite(norm.getX(i)));
      assert.ok(Number.isFinite(norm.getY(i)));
      assert.ok(Number.isFinite(norm.getZ(i)));
    }
    geo.dispose();
  }
});

test('sculpted black metallic ring geometries close cleanly with valid normals', () => {
  for (const spec of RING_ORBIT_CONFIGS) {
    const geo = createSculptedRingGeometry(spec, 64, 16);
    const pos = geo.getAttribute('position');
    const norm = geo.getAttribute('normal');
    assert.ok(pos.count > 0);
    assert.equal(pos.count, norm.count);
    for (let i = 0; i < pos.count; i++) {
      assert.ok(Number.isFinite(pos.getX(i)));
      assert.ok(Number.isFinite(norm.getX(i)));
    }
    geo.dispose();
  }
});

test('crystal rotates continuously on X, Y, and Z axes', () => {
  const r0 = computeCrystalRotation(0);
  const r1 = computeCrystalRotation(2.0);
  assert.notEqual(r0[0], r1[0]);
  assert.notEqual(r0[1], r1[1]);
  assert.notEqual(r0[2], r1[2]);
});

test('orbiting rings rotate at distinct speeds and opposing directions', () => {
  assert.equal(RING_ORBIT_CONFIGS.length, 4);
  const speedsY = new Set(RING_ORBIT_CONFIGS.map((r) => r.spinSpeed[1]));
  assert.equal(speedsY.size, RING_ORBIT_CONFIGS.length);
  assert.ok(RING_ORBIT_CONFIGS.some((r) => r.spinSpeed[1] > 0));
  assert.ok(RING_ORBIT_CONFIGS.some((r) => r.spinSpeed[1] < 0));

  const d0 = computeRingRotation(RING_ORBIT_CONFIGS[0], 3)[1] - computeRingRotation(RING_ORBIT_CONFIGS[0], 0)[1];
  const d1 = computeRingRotation(RING_ORBIT_CONFIGS[1], 3)[1] - computeRingRotation(RING_ORBIT_CONFIGS[1], 0)[1];
  assert.notEqual(Math.sign(d0), Math.sign(d1));
});

test('floating animation oscillates smoothly up and down', () => {
  const values = [0, 0.7, 1.4, 2.7, 4.1].map((t) => computeFloatOffset(t));
  assert.ok(Math.max(...values) > 0.05);
  assert.ok(Math.min(...values) < -0.05);
});
