import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKGROUND_PRESETS,
  computeMagneticOffset,
  computeParallaxOffset,
  computeParticleCount,
  resolveBackgroundPreset,
} from './ambientBackground';

test('resolveBackgroundPreset maps every public page and excludes admin', () => {
  assert.equal(resolveBackgroundPreset('home'), 'home');
  assert.equal(resolveBackgroundPreset('about'), 'about');
  assert.equal(resolveBackgroundPreset('services'), 'services');
  assert.equal(resolveBackgroundPreset('service-detail'), 'services');
  assert.equal(resolveBackgroundPreset('portfolio'), 'portfolio');
  assert.equal(resolveBackgroundPreset('project-detail'), 'portfolio');
  assert.equal(resolveBackgroundPreset('blog'), 'blog');
  assert.equal(resolveBackgroundPreset('contact'), 'contact');
  assert.equal(resolveBackgroundPreset('process'), 'process');
  assert.equal(resolveBackgroundPreset('quote'), 'quote');
  assert.equal(resolveBackgroundPreset('admin'), null);
});

test('all presets respect 5-20% opacity bounds and carry TRAVIX SOLUTIONS identity', () => {
  for (const [id, preset] of Object.entries(BACKGROUND_PRESETS)) {
    assert.ok(preset.words.length >= 3, `${id} must define multiple floating words`);
    assert.ok(
      preset.words.some((w) => w.text === 'TRAVIX SOLUTIONS'),
      `${id} must include TRAVIX SOLUTIONS brand identity`,
    );
    for (const w of preset.words) {
      assert.ok(
        w.opacityDark >= 0.05 && w.opacityDark <= 0.2,
        `${id}/${w.id} opacityDark ${w.opacityDark} out of [0.05, 0.20] range`,
      );
      assert.ok(
        w.opacityLight >= 0.04 && w.opacityLight <= 0.16,
        `${id}/${w.id} opacityLight ${w.opacityLight} out of subtle range`,
      );
      assert.ok(w.depth > 0 && w.depth <= 1, `${id}/${w.id} depth must be valid`);
    }
    assert.ok(
      preset.particleCountMobile < preset.particleCountDesktop,
      `${id} mobile particle density must be lower than desktop`,
    );
    assert.equal(computeParticleCount(true, preset), preset.particleCountMobile);
    assert.equal(computeParticleCount(false, preset), preset.particleCountDesktop);
  }
});

test('parallax offsets react smoothly to scroll and pointer in both directions', () => {
  const rest = computeParallaxOffset(0, 0, 0, 0.5);
  const scrolledDown = computeParallaxOffset(600, 0, 0, 0.5);
  const scrolledBackUp = computeParallaxOffset(200, 0, 0, 0.5);
  assert.notEqual(scrolledDown.y, rest.y);
  assert.notEqual(scrolledBackUp.y, scrolledDown.y);

  const left = computeParallaxOffset(0, -1, 0, 0.6, 30);
  const right = computeParallaxOffset(0, 1, 0, 0.6, 30);
  assert.ok(left.x < 0 || left.x < right.x);
  assert.ok(right.x > left.x);
});

test('magnetic attraction vanishes outside radius and stays capped inside', () => {
  assert.deepEqual(computeMagneticOffset(300, 0, 220, 14), { x: 0, y: 0 });
  const pull = computeMagneticOffset(60, 0, 220, 14);
  assert.ok(pull.x > 0 && pull.x <= 14);
  assert.equal(pull.y, 0);
  const zero = computeMagneticOffset(0, 0, 220, 14);
  assert.deepEqual(zero, { x: 0, y: 0 });
});
