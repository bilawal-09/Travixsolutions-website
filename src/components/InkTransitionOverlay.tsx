import { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  INK_TRANSITION_DURATION_MS,
  buildOrganicInkPoints,
  easeLiquidRetract,
  easeLiquidSpread,
  generateInkDroplets,
  pointsToSmoothSvgPath,
  type InkTransitionState,
} from '../utils/inkTransition';

interface InkTransitionOverlayProps {
  transition: InkTransitionState | null;
  onComplete: (id: number) => void;
}

const DROPLET_FILLS = {
  purple: 'rgba(124, 58, 237, 0.85)',
  violet: 'rgba(168, 85, 247, 0.78)',
  obsidian: 'rgba(9, 9, 11, 0.9)',
} as const;

export function InkTransitionOverlay({ transition, onComplete }: InkTransitionOverlayProps) {
  const fallbackFillRef = useRef<SVGPathElement | null>(null);
  const outerHaloRef = useRef<SVGPathElement | null>(null);
  const glowRingRef = useRef<SVGPathElement | null>(null);
  const innerRimRef = useRef<SVGPathElement | null>(null);
  const originRippleRef = useRef<SVGCircleElement | null>(null);
  const dropletRefs = useRef<(SVGCircleElement | null)[]>([]);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const droplets = useMemo(() => generateInkDroplets(14), []);

  useEffect(() => {
    if (!transition) return;

    const { id, direction, x, y, maxRadius, mode, onMidpoint } = transition;
    let rafId = 0;
    let midpointFired = false;
    const startTime = performance.now();

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const u = Math.min(1, Math.max(0, elapsed / INK_TRANSITION_DURATION_MS));

      let coverage: number;
      if (mode === 'fallback') {
        // Fallback expands obsidian ink to cover the full screen, flips theme, then gently dissolves.
        if (u <= 0.54) {
          coverage = easeLiquidSpread(u / 0.54);
        } else {
          if (!midpointFired) {
            midpointFired = true;
            onMidpoint?.();
          }
          coverage = easeLiquidRetract((u - 0.54) / 0.46);
        }
      } else {
        coverage = direction === 'to-dark' ? easeLiquidSpread(u) : easeLiquidRetract(u);
      }

      const radius = maxRadius * coverage;
      const phase =
        direction === 'to-dark' ? u * Math.PI * 1.65 : (1 - u) * Math.PI * 1.65 + 0.6;

      // Primary contour matches the exact WAAPI View Transition polygon clip-path.
      const primaryPoints = buildOrganicInkPoints(x, y, radius, coverage, phase, 72, 1);
      const primaryPath = pointsToSmoothSvgPath(primaryPoints);

      // Secondary feathered outer bleeding ring mimics ink diffusing into water.
      const haloPoints = buildOrganicInkPoints(
        x,
        y,
        radius * 1.032 + 12 * Math.sin(u * Math.PI),
        coverage,
        phase + 0.55,
        64,
        1.22,
      );
      const haloPath = pointsToSmoothSvgPath(haloPoints);

      // Inner crisp Royal Purple crest sitting slightly inside the expanding edge.
      const innerPoints = buildOrganicInkPoints(
        x,
        y,
        Math.max(0, radius * 0.968 - 4),
        coverage,
        phase - 0.42,
        64,
        0.92,
      );
      const innerPath = pointsToSmoothSvgPath(innerPoints);

      const waveVisibility = Math.sin(u * Math.PI);
      const ringOpacity = Math.max(0, Math.min(1, waveVisibility * 1.25));

      if (fallbackFillRef.current) {
        if (mode === 'fallback') {
          fallbackFillRef.current.setAttribute('d', primaryPath);
          fallbackFillRef.current.setAttribute(
            'fill',
            direction === 'to-dark' ? '#09090B' : '#F8FAFC',
          );
          fallbackFillRef.current.setAttribute('opacity', u < 0.92 ? '1' : String((1 - u) / 0.08));
        } else {
          fallbackFillRef.current.setAttribute('opacity', '0');
        }
      }

      if (outerHaloRef.current) {
        outerHaloRef.current.setAttribute('d', haloPath);
        outerHaloRef.current.setAttribute('opacity', (ringOpacity * 0.58).toFixed(3));
        outerHaloRef.current.setAttribute(
          'stroke-width',
          (22 + waveVisibility * 30).toFixed(1),
        );
      }

      if (glowRingRef.current) {
        glowRingRef.current.setAttribute('d', primaryPath);
        glowRingRef.current.setAttribute('opacity', (ringOpacity * 0.92).toFixed(3));
        glowRingRef.current.setAttribute(
          'stroke-width',
          (6 + waveVisibility * 10).toFixed(1),
        );
      }

      if (innerRimRef.current) {
        innerRimRef.current.setAttribute('d', innerPath);
        innerRimRef.current.setAttribute('opacity', (ringOpacity * 0.48).toFixed(3));
        innerRimRef.current.setAttribute(
          'stroke-width',
          (2 + waveVisibility * 4.5).toFixed(1),
        );
      }

      if (originRippleRef.current) {
        const rippleT = direction === 'to-dark' ? Math.min(1, u * 2.2) : Math.max(0, (u - 0.55) / 0.45);
        const rippleR =
          direction === 'to-dark' ? 14 + rippleT * 96 : 110 * (1 - rippleT) + 12;
        const rippleOpacity =
          direction === 'to-dark'
            ? (1 - rippleT) * 0.72
            : Math.sin(rippleT * Math.PI) * 0.72;
        originRippleRef.current.setAttribute('r', rippleR.toFixed(1));
        originRippleRef.current.setAttribute('opacity', Math.max(0, rippleOpacity).toFixed(3));
      }

      for (let i = 0; i < droplets.length; i++) {
        const el = dropletRefs.current[i];
        if (!el) continue;
        const d = droplets[i];
        const driftedU = Math.max(0, Math.min(1, u + d.lag));
        const localCoverage =
          direction === 'to-dark' ? easeLiquidSpread(driftedU) : easeLiquidRetract(driftedU);
        const driftRadius = maxRadius * localCoverage * d.distanceFactor;
        const wobbleAngle = d.angle + Math.sin(u * Math.PI * 2 + i) * 0.04;
        const dx = x + Math.cos(wobbleAngle) * driftRadius;
        const dy = y + Math.sin(wobbleAngle) * driftRadius;
        const scale = Math.sin(u * Math.PI);
        el.setAttribute('cx', dx.toFixed(1));
        el.setAttribute('cy', dy.toFixed(1));
        el.setAttribute('r', Math.max(0, d.radius * (0.45 + scale * 0.85)).toFixed(1));
        el.setAttribute('opacity', (d.alpha * scale).toFixed(3));
      }

      if (u < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        if (mode === 'fallback' && !midpointFired) {
          midpointFired = true;
          onMidpoint?.();
        }
        onCompleteRef.current(id);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [droplets, transition]);

  if (!transition || typeof document === 'undefined') return null;

  const { viewportWidth, viewportHeight, x, y, direction } = transition;
  const strokePrimary = direction === 'to-dark' ? '#7C3AED' : '#A855F7';
  const strokeHalo = direction === 'to-dark' ? 'url(#travix-ink-halo-dark)' : 'url(#travix-ink-halo-light)';
  const innerStroke = direction === 'to-dark' ? '#A855F7' : '#09090B';

  return createPortal(
    <div
      data-testid="ink-transition-overlay"
      data-direction={direction}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${viewportWidth} ${viewportHeight}`}
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <defs>
          <radialGradient
            id="travix-ink-halo-dark"
            cx={x}
            cy={y}
            r={transition.maxRadius}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#09090B" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#7C3AED" stopOpacity="0.68" />
            <stop offset="85%" stopColor="#A855F7" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0.4" />
          </radialGradient>
          <radialGradient
            id="travix-ink-halo-light"
            cx={x}
            cy={y}
            r={transition.maxRadius}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#A855F7" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0.45" />
          </radialGradient>
          <filter id="travix-ink-glow" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="travix-ink-soft-blur" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>

        {/* Fallback fill layer for browsers without View Transitions API */}
        <path ref={fallbackFillRef} d="" fill="#09090B" opacity="0" />

        {/* Outer feathered ink bloom */}
        <path
          ref={outerHaloRef}
          d=""
          fill="none"
          stroke={strokeHalo}
          strokeWidth="32"
          strokeLinejoin="round"
          strokeLinecap="round"
          filter="url(#travix-ink-soft-blur)"
          opacity="0"
        />

        {/* Primary luminous Royal Purple liquid ink crest */}
        <path
          ref={glowRingRef}
          d=""
          fill="none"
          stroke={strokePrimary}
          strokeWidth="10"
          strokeLinejoin="round"
          strokeLinecap="round"
          filter="url(#travix-ink-glow)"
          opacity="0"
        />

        {/* Crisp inner liquid highlight/shadow rim */}
        <path
          ref={innerRimRef}
          d=""
          fill="none"
          stroke={innerStroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity="0"
        />

        {/* Ripple right around the clicked theme toggle button */}
        <circle
          ref={originRippleRef}
          cx={x}
          cy={y}
          r="14"
          fill="none"
          stroke="#A855F7"
          strokeWidth="2.5"
          filter="url(#travix-ink-glow)"
          opacity="0"
        />

        {/* Organic ink droplets fanning out or pulling back in */}
        {droplets.map((d, index) => (
          <circle
            key={index}
            ref={(node) => {
              dropletRefs.current[index] = node;
            }}
            cx={x}
            cy={y}
            r="0"
            fill={DROPLET_FILLS[d.hue]}
            opacity="0"
          />
        ))}
      </svg>
    </div>,
    document.body,
  );
}
