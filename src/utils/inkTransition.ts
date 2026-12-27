export type InkDirection = 'to-dark' | 'to-light';

export interface InkOrigin {
  x: number;
  y: number;
}

export interface InkTransitionState {
  id: number;
  direction: InkDirection;
  x: number;
  y: number;
  viewportWidth: number;
  viewportHeight: number;
  maxRadius: number;
  mode: 'view-transition' | 'fallback';
  /** Callback fired once in fallback mode at peak coverage so the theme flips under the ink. */
  onMidpoint?: () => void;
}

export interface InkPoint {
  x: number;
  y: number;
}

export interface InkDroplet {
  angle: number;
  distanceFactor: number;
  radius: number;
  lag: number;
  alpha: number;
  hue: 'purple' | 'violet' | 'obsidian';
}

/** Total ink transition duration in ms (within cinematic 900–1200ms range). */
export const INK_TRANSITION_DURATION_MS = 1050;

/** Extra radius multiplier ensuring organic displaced lobes never leave corners exposed. */
export const INK_RADIUS_SAFETY_MULTIPLIER = 1.1;

/** Default number of polygon/path vertices for smooth organic ink contours. */
export const INK_CONTOUR_SEGMENTS = 72;

/**
 * Computes the maximum Euclidean distance from the click origin to the farthest
 * viewport corner, multiplied by a safety margin so displaced organic lobes
 * cover 100% of every corner.
 */
export function computeMaxInkRadius(
  x: number,
  y: number,
  viewportWidth: number,
  viewportHeight: number,
): number {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);
  const clampedX = Math.max(0, Math.min(safeW, x));
  const clampedY = Math.max(0, Math.min(safeH, y));
  const dx = Math.max(clampedX, safeW - clampedX);
  const dy = Math.max(clampedY, safeH - clampedY);
  return Math.hypot(dx, dy) * INK_RADIUS_SAFETY_MULTIPLIER;
}

/**
 * Smooth fluid easing curve for liquid ink spreading outward:
 * responsive launch from the toggle button, viscous glide across mid-screen,
 * soft deceleration into full corner coverage.
 */
export function easeLiquidSpread(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  if (x === 0 || x === 1) return x;
  const easeInOut = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const easeOut = 1 - Math.pow(1 - x, 2.2);
  return easeInOut * 0.68 + easeOut * 0.32;
}

/**
 * Smooth fluid easing curve for dark ink retracting back into the toggle button.
 * Returns normalized coverage in [0, 1] where 1 = full dark screen, 0 = fully retracted.
 */
export function easeLiquidRetract(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  if (x === 0) return 1;
  if (x === 1) return 0;
  // Crisp initial suction from the far corners so reverse motion is felt immediately.
  const easeInOut = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const easeOut = 1 - Math.pow(1 - x, 2.4);
  const progress = easeInOut * 0.42 + easeOut * 0.58;
  return 1 - progress;
}

/**
 * Computes the organic contour displacement amplitude envelope at normalized progress [0, 1].
 * Peaks cleanly mid-flight for unmistakable liquid waves, tapers to 0 at endpoints so the
 * settled viewport has crisp zero-artifact edges.
 */
export function getInkWobbleAmplitude(coverage: number): number {
  const c = Math.max(0, Math.min(1, coverage));
  return Math.sin(c * Math.PI) * 0.105;
}

/**
 * Generates deterministic radial ink contour points around (cx, cy) with multi-harmonic
 * organic lobes resembling black liquid ink diffusing in water.
 */
export function buildOrganicInkPoints(
  cx: number,
  cy: number,
  baseRadius: number,
  coverage: number,
  phase: number,
  segments: number = INK_CONTOUR_SEGMENTS,
  wobbleScale = 1,
): InkPoint[] {
  const rBase = Math.max(0, baseRadius);
  const amp = getInkWobbleAmplitude(coverage) * wobbleScale;
  const points: InkPoint[] = [];

  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const harmonic =
      Math.sin(theta * 5 + phase * 1.8) * 0.48 +
      Math.cos(theta * 8 - phase * 1.35) * 0.30 +
      Math.sin(theta * 13 + phase * 2.4) * 0.14 +
      Math.cos(theta * 3 - phase * 0.9) * 0.22;
    const r = rBase * Math.max(0.76, 1 + amp * harmonic);
    points.push({
      x: cx + Math.cos(theta) * r,
      y: cy + Math.sin(theta) * r,
    });
  }

  return points;
}

/**
 * Converts organic contour points into a closed smooth quadratic-bezier SVG path.
 */
export function pointsToSmoothSvgPath(points: InkPoint[]): string {
  const len = points.length;
  if (len === 0) return '';
  if (len < 3) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} Z`;
  }

  const startX = (points[len - 1].x + points[0].x) / 2;
  const startY = (points[len - 1].y + points[0].y) / 2;
  let d = `M ${startX.toFixed(1)} ${startY.toFixed(1)}`;

  for (let i = 0; i < len; i++) {
    const curr = points[i];
    const next = points[(i + 1) % len];
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    d += ` Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }

  return `${d} Z`;
}

/**
 * Convenience helper producing a closed smooth SVG path for an organic ink blob.
 */
export function createOrganicInkPath(
  cx: number,
  cy: number,
  baseRadius: number,
  coverage = 0.5,
  phase = 0,
  segments = INK_CONTOUR_SEGMENTS,
  wobbleScale = 1,
): string {
  return pointsToSmoothSvgPath(
    buildOrganicInkPoints(cx, cy, baseRadius, coverage, phase, segments, wobbleScale),
  );
}

/**
 * Converts organic contour points into a CSS `polygon(...)` value in pixel units
 * for smooth GPU-composited View Transition clip-paths.
 */
export function pointsToCssPolygon(points: InkPoint[]): string {
  if (points.length === 0) return 'polygon(0px 0px)';
  const coords = points.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(', ');
  return `polygon(${coords})`;
}

/**
 * Dynamic thickness (px) of the glowing Royal Purple liquid ink frontier ribbon
 * sitting between the inner clipped snapshot and outer cutout snapshot.
 * Strictly 0 at endpoints so settled themes have zero edge artifacts.
 */
export function getInkRimWidth(u: number): number {
  const x = Math.max(0, Math.min(1, u));
  return Math.sin(x * Math.PI) * 44;
}

/**
 * Converts organic contour points into an inverted `polygon(evenodd, ...)` cutout
 * covering the full viewport EXCEPT inside the organic ink contour.
 */
export function pointsToOuterCutoutPolygon(
  points: InkPoint[],
  viewportWidth: number,
  viewportHeight: number,
): string {
  const w = Math.max(1, viewportWidth) + 4;
  const h = Math.max(1, viewportHeight) + 4;
  const outer = `-2px -2px, ${w.toFixed(1)}px -2px, ${w.toFixed(1)}px ${h.toFixed(1)}px, -2px ${h.toFixed(1)}px, -2px -2px`;
  if (points.length === 0) {
    return `polygon(evenodd, ${outer})`;
  }
  const innerPoints = points
    .map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`)
    .join(', ');
  const first = `${points[0].x.toFixed(1)}px ${points[0].y.toFixed(1)}px`;
  return `polygon(evenodd, ${outer}, ${innerPoints}, ${first}, -2px -2px)`;
}

/**
 * Builds deterministic WAAPI clip-path keyframes synchronized with the liquid ink contour
 * for the inner snapshot (new Dark page on to-dark; retracting Dark page on to-light).
 */
export function buildInkClipKeyframes(
  direction: InkDirection,
  x: number,
  y: number,
  maxRadius: number,
  steps = 32,
): Keyframe[] {
  const frames: Keyframe[] = [];
  const totalSteps = Math.max(8, steps);

  for (let i = 0; i <= totalSteps; i++) {
    const u = i / totalSteps;
    const coverage = direction === 'to-dark' ? easeLiquidSpread(u) : easeLiquidRetract(u);
    const radius = maxRadius * coverage;
    const phase = direction === 'to-dark' ? u * Math.PI * 1.65 : (1 - u) * Math.PI * 1.65 + 0.6;
    const points = buildOrganicInkPoints(x, y, radius, coverage, phase, INK_CONTOUR_SEGMENTS, 1);

    frames.push({
      offset: u,
      clipPath: pointsToCssPolygon(points),
    });
  }

  return frames;
}

/**
 * Builds deterministic WAAPI `polygon(evenodd, ...)` cutout keyframes for the outer snapshot
 * slightly ahead of the inner liquid edge, exposing a vivid Royal Purple glowing ink ribbon
 * strictly between the two real page snapshots (zero black void, zero mask-image artifacts).
 */
export function buildInkOuterCutoutKeyframes(
  direction: InkDirection,
  x: number,
  y: number,
  viewportWidth: number,
  viewportHeight: number,
  maxRadius: number,
  steps = 32,
): Keyframe[] {
  const frames: Keyframe[] = [];
  const totalSteps = Math.max(8, steps);

  for (let i = 0; i <= totalSteps; i++) {
    const u = i / totalSteps;
    const coverage = direction === 'to-dark' ? easeLiquidSpread(u) : easeLiquidRetract(u);
    const rim = getInkRimWidth(u);
    const radius = maxRadius * coverage + rim;
    const phase =
      direction === 'to-dark'
        ? u * Math.PI * 1.65 + 0.46
        : (1 - u) * Math.PI * 1.65 + 1.06;
    const points = buildOrganicInkPoints(x, y, radius, coverage, phase, INK_CONTOUR_SEGMENTS, 1.38);

    frames.push({
      offset: u,
      clipPath: pointsToOuterCutoutPolygon(points, viewportWidth, viewportHeight),
    });
  }

  return frames;
}

/**
 * Deterministic ink droplets that fan slightly ahead of the liquid ink wave (to-dark)
 * or trail inward during the reverse suction pull (to-light).
 */
export function generateInkDroplets(count = 14): InkDroplet[] {
  const droplets: InkDroplet[] = [];
  const hues: InkDroplet['hue'][] = ['purple', 'obsidian', 'violet', 'purple', 'obsidian'];

  for (let i = 0; i < count; i++) {
    // Golden-angle spacing avoids obvious symmetry/grid artifacts.
    const angle = ((i * 137.508 + 19) % 360) * (Math.PI / 180);
    const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const frac = seed - Math.floor(seed);
    const seed2 = Math.sin(i * 39.346 + 11.135) * 24634.6345;
    const frac2 = seed2 - Math.floor(seed2);

    droplets.push({
      angle,
      distanceFactor: 0.96 + frac * 0.14,
      radius: 4 + frac2 * 10,
      lag: (frac - 0.35) * 0.09,
      alpha: 0.42 + frac2 * 0.44,
      hue: hues[i % hues.length],
    });
  }

  return droplets;
}
