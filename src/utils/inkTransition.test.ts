import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INK_RADIUS_SAFETY_MULTIPLIER,
  INK_TRANSITION_DURATION_MS,
  buildInkClipKeyframes,
  buildInkOuterCutoutKeyframes,
  buildOrganicInkPoints,
  computeMaxInkRadius,
  createOrganicInkPath,
  easeLiquidRetract,
  easeLiquidSpread,
  generateInkDroplets,
  getInkRimWidth,
  getInkWobbleAmplitude,
} from './inkTransition';

test('ink transition duration stays within 900-1200ms cinematic window', () => {
  assert.ok(INK_TRANSITION_DURATION_MS >= 900, 'duration should be >= 900ms');
  assert.ok(INK_TRANSITION_DURATION_MS <= 1200, 'duration should be <= 1200ms');
});

test('computeMaxInkRadius strictly covers all viewport corners with safety margin', () => {
  const cases = [
    { x: 1320, y: 42, w: 1440, h: 900 },
    { x: 340, y: 38, w: 390, h: 844 },
    { x: 720, y: 450, w: 1440, h: 900 },
    { x: 0, y: 0, w: 1280, h: 720 },
  ];

  for (const c of cases) {
    const r = computeMaxInkRadius(c.x, c.y, c.w, c.h);
    const corners = [
      Math.hypot(c.x, c.y),
      Math.hypot(c.w - c.x, c.y),
      Math.hypot(c.x, c.h - c.y),
      Math.hypot(c.w - c.x, c.h - c.y),
    ];
    const farthest = Math.max(...corners);
    assert.ok(
      r >= farthest * INK_RADIUS_SAFETY_MULTIPLIER - 0.01,
      `expected radius ${r} to cover farthest corner ${farthest} with safety factor`,
    );
  }
});

test('easing functions start/end cleanly and stay monotonic', () => {
  assert.equal(easeLiquidSpread(0), 0);
  assert.equal(easeLiquidSpread(1), 1);
  assert.equal(easeLiquidRetract(0), 1);
  assert.equal(easeLiquidRetract(1), 0);

  let prevSpread = -1;
  let prevRetract = 2;
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const s = easeLiquidSpread(u);
    const r = easeLiquidRetract(u);
    assert.ok(s >= prevSpread, `spread must be non-decreasing at u=${u}`);
    assert.ok(r <= prevRetract, `retract must be non-increasing at u=${u}`);
    prevSpread = s;
    prevRetract = r;
  }
});

test('organic ink wobble and rim width peak mid-flight and settle cleanly to zero', () => {
  assert.equal(getInkWobbleAmplitude(0), 0);
  assert.ok(Math.abs(getInkWobbleAmplitude(1)) < 1e-12);
  assert.ok(getInkWobbleAmplitude(0.5) > 0.04);

  assert.equal(getInkRimWidth(0), 0);
  assert.ok(Math.abs(getInkRimWidth(1)) < 1e-12);
  assert.ok(getInkRimWidth(0.5) > 25);
});

test('organic ink path, inner polygon keyframes, and outer evenodd cutouts are valid', () => {
  const path = createOrganicInkPath(1200, 40, 480, 0.45, 0.9);
  assert.ok(path.startsWith('M '), 'path must start with move command');
  assert.ok(path.endsWith(' Z'), 'path must be closed');
  assert.ok(!path.includes('NaN'), 'path must not contain NaN');

  const points = buildOrganicInkPoints(500, 300, 200, 0.5, 1.2);
  assert.equal(points.length, 72);
  for (const pt of points) {
    assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y));
  }

  const darkFrames = buildInkClipKeyframes('to-dark', 1320, 42, 1800, 16);
  const lightFrames = buildInkClipKeyframes('to-light', 1320, 42, 1800, 16);
  const darkOuter = buildInkOuterCutoutKeyframes('to-dark', 1320, 42, 1440, 900, 1800, 16);
  const lightOuter = buildInkOuterCutoutKeyframes('to-light', 1320, 42, 1440, 900, 1800, 16);

  assert.equal(darkFrames.length, 17);
  assert.equal(lightFrames.length, 17);
  assert.equal(darkOuter.length, 17);
  assert.equal(lightOuter.length, 17);
  assert.ok(String(darkFrames[8].clipPath).startsWith('polygon('));
  assert.ok(String(lightFrames[8].clipPath).startsWith('polygon('));
  assert.ok(String(darkOuter[8].clipPath).startsWith('polygon(evenodd,'));
  assert.ok(String(lightOuter[8].clipPath).startsWith('polygon(evenodd,'));
});

test('generateInkDroplets produces deterministic organic droplets', () => {
  const a = generateInkDroplets(12);
  const b = generateInkDroplets(12);
  assert.equal(a.length, 12);
  assert.deepEqual(a, b);
  for (const d of a) {
    assert.ok(d.radius >= 4 && d.radius <= 14);
    assert.ok(d.alpha > 0 && d.alpha <= 1);
  }
});
