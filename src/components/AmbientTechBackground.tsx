import { memo, useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { PageRoute } from '../types/site';
import {
  BACKGROUND_PRESETS,
  computeMagneticOffset,
  computeParallaxOffset,
  computeParticleCount,
  resolveBackgroundPreset,
  type AmbientGridStyle,
  type BackgroundPresetConfig,
} from '../utils/ambientBackground';
import { useTheme } from '../context/ThemeContext';
import { useMotionPreferences } from './InteractiveMotion';

interface AmbientTechBackgroundProps {
  page: PageRoute['page'];
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  depth: number;
  magnetic: boolean;
  hue: 'purple' | 'violet' | 'lilac';
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

function AmbientSvgPattern({
  gridStyle,
  reduced,
}: {
  gridStyle: AmbientGridStyle;
  reduced: boolean;
}) {
  const dashClass = reduced ? '' : 'ambient-dash-flow';
  const dashSlowClass = reduced ? '' : 'ambient-dash-flow-slow';
  const spinClass = reduced ? '' : 'ambient-slow-spin';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full text-[#6D28D9] dark:text-[#A855F7]"
    >
      <defs>
        <pattern id="tx-digital-grid" width="72" height="72" patternUnits="userSpaceOnUse">
          <path
            d="M 72 0 L 0 0 0 72"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.6"
            strokeOpacity="0.08"
          />
          <circle cx="0" cy="0" r="1.1" fill="currentColor" fillOpacity="0.14" />
        </pattern>
        <pattern id="tx-dot-matrix" width="56" height="56" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="currentColor" fillOpacity="0.11" />
        </pattern>
      </defs>

      {/* Subtle base architectural texture tailored to page type */}
      {(gridStyle === 'digital-grid' || gridStyle === 'circuit') && (
        <rect width="1440" height="900" fill="url(#tx-digital-grid)" />
      )}
      {(gridStyle === 'constellation' || gridStyle === 'editorial' || gridStyle === 'subtle-grid') && (
        <rect width="1440" height="900" fill="url(#tx-dot-matrix)" />
      )}

      {/* Animated circuit / flow pathways */}
      {(gridStyle === 'constellation' || gridStyle === 'circuit' || gridStyle === 'flow') && (
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M -20 180 L 170 180 L 230 240 L 420 240"
            strokeWidth="1.2"
            strokeOpacity="0.16"
            className={dashClass}
          />
          <path
            d="M 1460 140 L 1220 140 L 1160 210 L 980 210"
            strokeWidth="1.1"
            strokeOpacity="0.14"
            className={dashSlowClass}
          />
          <path
            d="M -20 710 L 210 710 L 290 640 L 520 640"
            strokeWidth="1.2"
            strokeOpacity="0.13"
            className={dashSlowClass}
          />
          <path
            d="M 1460 760 L 1210 760 L 1130 680 L 920 680"
            strokeWidth="1.2"
            strokeOpacity="0.15"
            className={dashClass}
          />
          <circle cx="420" cy="240" r="3" fill="currentColor" fillOpacity="0.24" />
          <circle cx="980" cy="210" r="2.8" fill="currentColor" fillOpacity="0.2" />
          <circle cx="520" cy="640" r="3" fill="currentColor" fillOpacity="0.2" />
          <circle cx="920" cy="680" r="3" fill="currentColor" fillOpacity="0.22" />
        </g>
      )}

      {/* Orbital rings & identity geometry (About + Home accents) */}
      {(gridStyle === 'orbital' || gridStyle === 'constellation') && (
        <g fill="none" stroke="currentColor" opacity="0.12">
          <g className={spinClass}>
            <circle cx="1220" cy="220" r="190" strokeWidth="1" strokeDasharray="10 14" />
            <circle cx="1220" cy="220" r="128" strokeWidth="0.8" />
          </g>
          <g className={spinClass}>
            <circle cx="210" cy="690" r="160" strokeWidth="1" strokeDasharray="6 12" />
            <polygon points="210,590 296,640 296,740 210,790 124,740 124,640" strokeWidth="0.8" />
          </g>
        </g>
      )}

      {/* Digital framing crosshairs for Portfolio */}
      {gridStyle === 'digital-grid' && (
        <g stroke="currentColor" strokeWidth="1" strokeOpacity="0.16" fill="none">
          <path d="M 144 144 h 18 M 153 135 v 18" />
          <path d="M 1296 216 h 18 M 1305 207 v 18" />
          <path d="M 216 720 h 18 M 225 711 v 18" />
          <path d="M 1152 648 h 18 M 1161 639 v 18" />
          <rect x="1110" y="130" width="210" height="140" rx="18" strokeDasharray="8 10" />
          <rect x="120" y="610" width="180" height="120" rx="18" strokeDasharray="8 10" />
        </g>
      )}

      {/* Subtle editorial guide lines for Blog */}
      {gridStyle === 'editorial' && (
        <g stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.11" fill="none">
          <line x1="92" y1="0" x2="92" y2="900" strokeDasharray="5 11" />
          <line x1="1348" y1="0" x2="1348" y2="900" strokeDasharray="5 11" />
          <path d="M 60 280 L 180 280" strokeWidth="1.2" className={dashClass} />
          <path d="M 1260 620 L 1380 620" strokeWidth="1.2" className={dashSlowClass} />
        </g>
      )}

      {/* Network constellation lines for Contact */}
      {gridStyle === 'network' && (
        <g stroke="currentColor" fill="none" strokeOpacity="0.15">
          <path d="M 120 260 Q 420 120 720 220 T 1320 250" strokeWidth="1.2" className={dashClass} />
          <path d="M 160 660 Q 480 780 760 620 T 1300 660" strokeWidth="1.2" className={dashSlowClass} />
          <circle cx="120" cy="260" r="4" fill="currentColor" fillOpacity="0.22" />
          <circle cx="720" cy="220" r="4" fill="currentColor" fillOpacity="0.22" />
          <circle cx="1320" cy="250" r="4" fill="currentColor" fillOpacity="0.22" />
          <circle cx="160" cy="660" r="3.5" fill="currentColor" fillOpacity="0.2" />
          <circle cx="760" cy="620" r="3.5" fill="currentColor" fillOpacity="0.2" />
          <circle cx="1300" cy="660" r="3.5" fill="currentColor" fillOpacity="0.2" />
        </g>
      )}
    </svg>
  );
}

function createParticles(width: number, height: number, count: number): Particle[] {
  const hues: Particle['hue'][] = ['purple', 'violet', 'lilac'];
  return Array.from({ length: count }, (_, idx) => {
    const depth = 0.25 + (idx % 5) * 0.16;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28 * (0.6 + depth * 0.6),
      vy: (Math.random() - 0.5) * 0.24 * (0.6 + depth * 0.6),
      r: 0.9 + (idx % 4) * 0.65,
      alpha: 0.18 + (idx % 5) * 0.09,
      depth,
      magnetic: idx % 4 === 0,
      hue: hues[idx % hues.length],
    };
  });
}

export const AmbientTechBackground = memo(function AmbientTechBackground({
  page,
}: AmbientTechBackgroundProps) {
  const presetId = resolveBackgroundPreset(page);
  const { isDark } = useTheme();
  const { reduced, touch, isMobile } = useMotionPreferences();
  const lightweightMode = reduced || touch || isMobile;

  const preset: BackgroundPresetConfig | null = presetId ? BACKGROUND_PRESETS[presetId] : null;
  const presetRef = useRef<BackgroundPresetConfig | null>(preset);
  presetRef.current = preset;
  const isDarkRef = useRef<boolean>(isDark);
  isDarkRef.current = isDark;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wordRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const tokenRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const svgLayerRef = useRef<HTMLDivElement | null>(null);
  const glowARef = useRef<HTMLDivElement | null>(null);
  const glowBRef = useRef<HTMLDivElement | null>(null);

  const visibleWords = useMemo(() => preset?.words ?? [], [preset]);
  const visibleTokens = useMemo(() => preset?.tokens ?? [], [preset]);

  useEffect(() => {
    if (!presetId || lightweightMode) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768 || touch;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const configureCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768 || touch;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      if (canvas) {
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }
    };

    configureCanvasSize();

    const activePreset = presetRef.current ?? BACKGROUND_PRESETS.home;
    let particles = createParticles(width, height, computeParticleCount(isMobile, activePreset));
    const trail: TrailPoint[] = [];

    let scrollTarget = window.scrollY;
    let scrollCurrent = scrollTarget;
    let lastScrollY = scrollTarget;
    let scrollVelocity = 0;

    let pointerTargetX = width * 0.5;
    let pointerTargetY = height * 0.4;
    let pointerX = pointerTargetX;
    let pointerY = pointerTargetY;
    let pointerActive = false;

    let rafId = 0;
    let paused = document.hidden;
    const startMs = performance.now();

    const handleResize = () => {
      configureCanvasSize();
      const cfg = presetRef.current ?? BACKGROUND_PRESETS.home;
      const desired = computeParticleCount(isMobile, cfg);
      if (particles.length !== desired) {
        particles = createParticles(width, height, desired);
      }
    };

    const handleScroll = () => {
      scrollTarget = window.scrollY;
    };

    const handleMouseMove = (event: MouseEvent) => {
      pointerTargetX = event.clientX;
      pointerTargetY = event.clientY;
      pointerActive = true;
      if (!isMobile) {
        trail.push({ x: event.clientX, y: event.clientY, life: 1 });
        if (trail.length > 22) {
          trail.shift();
        }
      }
    };

    const handleMouseLeave = () => {
      pointerActive = false;
    };

    const handleVisibilityChange = () => {
      paused = document.hidden;
      if (!paused && rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (paused) return;

      const t = (now - startMs) * 0.001;
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.085;
      scrollVelocity = scrollTarget - lastScrollY;
      lastScrollY = scrollTarget;

      pointerX += (pointerTargetX - pointerX) * 0.075;
      pointerY += (pointerTargetY - pointerY) * 0.075;

      const normPX = width > 0 ? (pointerX / width) * 2 - 1 : 0;
      const normPY = height > 0 ? (pointerY / height) * 2 - 1 : 0;
      const scrollEnergy = Math.min(1, Math.abs(scrollVelocity) * 0.025);

      const cfg = presetRef.current;
      if (cfg) {
        // Gentle parallax drift on SVG architectural layer
        if (svgLayerRef.current) {
          const svgOffset = computeParallaxOffset(scrollCurrent, normPX, normPY, 0.2, 18);
          svgLayerRef.current.style.transform = `translate3d(${svgOffset.x.toFixed(1)}px, ${(svgOffset.y * 0.45).toFixed(1)}px, 0) scale(1.04)`;
        }

        // Scroll-reactive atmospheric Royal Purple glow orbs
        if (glowARef.current) {
          const aOff = computeParallaxOffset(scrollCurrent, normPX, normPY, 0.28, 34);
          glowARef.current.style.transform = `translate3d(${aOff.x.toFixed(1)}px, ${aOff.y.toFixed(1)}px, 0) scale(${(1 + scrollEnergy * 0.14).toFixed(3)})`;
        }
        if (glowBRef.current) {
          const bOff = computeParallaxOffset(scrollCurrent * 0.85, -normPX, -normPY, 0.34, 30);
          glowBRef.current.style.transform = `translate3d(${bOff.x.toFixed(1)}px, ${bOff.y.toFixed(1)}px, 0) scale(${(1 + scrollEnergy * 0.12).toFixed(3)})`;
        }

        // Multi-layer floating background typography
        for (let i = 0; i < cfg.words.length; i++) {
          const item = cfg.words[i];
          const el = wordRefs.current[item.id];
          if (!el) continue;

          const parallax = computeParallaxOffset(scrollCurrent, normPX, normPY, item.depth, 30);
          const driftX = Math.sin(t * item.driftSpeed + item.phase) * item.driftX;
          const driftY = Math.cos(t * item.driftSpeed * 0.85 + item.phase) * item.driftY;

          let magX = 0;
          let magY = 0;
          if (item.magnetic && pointerActive && !isMobile) {
            const anchorX = (item.xPct / 100) * width + 110;
            const anchorY = (item.yPct / 100) * height + 24;
            const mag = computeMagneticOffset(pointerX - anchorX, pointerY - anchorY, 260, 14);
            magX = mag.x;
            magY = mag.y;
          }

          const tx = parallax.x + driftX + magX;
          const ty = parallax.y + driftY + magY;
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${item.rotate}deg)`;
        }

        // Floating technical symbols & code tokens
        for (let i = 0; i < cfg.tokens.length; i++) {
          const item = cfg.tokens[i];
          const el = tokenRefs.current[item.id];
          if (!el) continue;

          const parallax = computeParallaxOffset(scrollCurrent, normPX, normPY, item.depth, 42);
          const driftX = Math.cos(t * 0.52 + item.phase) * item.driftX;
          const driftY = Math.sin(t * 0.44 + item.phase) * item.driftY;

          let magX = 0;
          let magY = 0;
          if (item.magnetic && pointerActive && !isMobile) {
            const anchorX = (item.xPct / 100) * width + 22;
            const anchorY = (item.yPct / 100) * height + 14;
            const mag = computeMagneticOffset(pointerX - anchorX, pointerY - anchorY, 210, 18);
            magX = mag.x;
            magY = mag.y;
          }

          const tx = parallax.x + driftX + magX;
          const ty = parallax.y + driftY + magY;
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        }
      }

      // Interactive canvas particles, network lines, and soft purple pointer trail
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
        const dark = isDarkRef.current;
        const maxDist = cfg
          ? isMobile
            ? cfg.connectionDistanceMobile
            : cfg.connectionDistanceDesktop
          : 130;

        // Soft purple pointer light trail
        if (!isMobile && trail.length > 1) {
          for (let i = trail.length - 1; i >= 0; i--) {
            trail[i].life -= 0.032;
            if (trail[i].life <= 0) {
              trail.splice(i, 1);
            }
          }
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const alpha = Math.max(0, p1.life) * (dark ? 0.24 : 0.14);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = dark
              ? `rgba(168, 85, 247, ${alpha.toFixed(3)})`
              : `rgba(124, 58, 237, ${alpha.toFixed(3)})`;
            ctx.lineWidth = Math.max(0.8, p1.life * 6.5);
            ctx.lineCap = 'round';
            ctx.stroke();
          }
        }

        // Scroll nudge gives bidirectional movement when scrolling up or down
        const clampedVel = Math.max(-18, Math.min(18, scrollVelocity));

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx + Math.sin(t * 0.35 + i) * 0.08;
          p.y += p.vy - clampedVel * 0.045 * p.depth;

          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
          if (p.y < -12) p.y = height + 12;
          if (p.y > height + 12) p.y = -12;

          if (pointerActive && !isMobile) {
            const dx = pointerX - p.x;
            const dy = pointerY - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 175 && dist > 1) {
              // Selected particles magnetically drift closer; others gently part around the cursor.
              const dir = p.magnetic ? 1 : -1;
              const force = (1 - dist / 175) * (p.magnetic ? 0.42 : 0.32);
              p.x += (dx / dist) * force * dir;
              p.y += (dy / dist) * force * dir;

              if (p.magnetic) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(pointerX, pointerY);
                ctx.strokeStyle = dark
                  ? `rgba(168, 85, 247, ${((1 - dist / 175) * 0.19).toFixed(3)})`
                  : `rgba(124, 58, 237, ${((1 - dist / 175) * 0.12).toFixed(3)})`;
                ctx.lineWidth = 0.8;
                ctx.stroke();
              }
            }
          }

          const nodeAlpha = Math.min(0.85, p.alpha + scrollEnergy * 0.18);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          if (dark) {
            ctx.fillStyle =
              p.hue === 'purple'
                ? `rgba(124, 58, 237, ${nodeAlpha.toFixed(3)})`
                : p.hue === 'violet'
                  ? `rgba(168, 85, 247, ${nodeAlpha.toFixed(3)})`
                  : `rgba(196, 181, 253, ${(nodeAlpha * 0.82).toFixed(3)})`;
          } else {
            ctx.fillStyle =
              p.hue === 'purple'
                ? `rgba(109, 40, 217, ${(nodeAlpha * 0.62).toFixed(3)})`
                : `rgba(124, 58, 237, ${(nodeAlpha * 0.5).toFixed(3)})`;
          }
          ctx.fill();

          if (p.magnetic && dark) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 3.1, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(124, 58, 237, ${(0.08 + scrollEnergy * 0.08).toFixed(3)})`;
            ctx.fill();
          }

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < maxDist) {
              const lineAlpha = (1 - dist / maxDist) * (dark ? 0.145 : 0.095);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = dark
                ? `rgba(124, 58, 237, ${lineAlpha.toFixed(3)})`
                : `rgba(109, 40, 217, ${lineAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    if (!touch) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.addEventListener('mouseleave', handleMouseLeave);
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [presetId, lightweightMode, touch]);

  if (!preset) return null;

  return (
    <div
      data-testid="ambient-tech-background"
      data-preset={preset.id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Layer 1: Atmospheric Royal Purple gradient orbs (no expensive blur filter on mobile) */}
      <div
        ref={glowARef}
        className={`absolute h-[54vw] w-[54vw] max-h-[680px] max-w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full md:blur-[95px] md:will-change-transform ${
          lightweightMode ? '' : 'ambient-aura-pulse'
        }`}
        style={{
          left: `${preset.glowPositionA.xPct}%`,
          top: `${preset.glowPositionA.yPct}%`,
          background: isDark
            ? 'radial-gradient(circle, rgba(124, 58, 237, 0.17) 0%, rgba(168, 85, 247, 0.06) 45%, rgba(9, 9, 11, 0) 72%)'
            : 'radial-gradient(circle, rgba(124, 58, 237, 0.085) 0%, rgba(168, 85, 247, 0.03) 48%, rgba(248, 250, 252, 0) 74%)',
        }}
      />
      <div
        ref={glowBRef}
        className={`absolute h-[48vw] w-[48vw] max-h-[620px] max-w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full md:blur-[100px] md:will-change-transform ${
          lightweightMode ? '' : 'ambient-aura-pulse'
        }`}
        style={{
          left: `${preset.glowPositionB.xPct}%`,
          top: `${preset.glowPositionB.yPct}%`,
          background: isDark
            ? 'radial-gradient(circle, rgba(168, 85, 247, 0.14) 0%, rgba(76, 29, 149, 0.07) 48%, rgba(9, 9, 11, 0) 74%)'
            : 'radial-gradient(circle, rgba(168, 85, 247, 0.07) 0%, rgba(59, 130, 246, 0.03) 50%, rgba(248, 250, 252, 0) 76%)',
        }}
      />

      {/* Layer 2: Page-specific architectural SVG grid, circuits, and geometry */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`svg-${preset.id}`}
          ref={svgLayerRef}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: lightweightMode ? 0.25 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 md:will-change-transform"
        >
          <AmbientSvgPattern gridStyle={preset.gridStyle} reduced={lightweightMode} />
        </motion.div>
      </AnimatePresence>

      {/* Layer 3: Subtle floating futuristic typography & technology tokens */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`type-${preset.id}`}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {visibleWords.map((word) => {
            const opacity = isDark ? word.opacityDark : word.opacityLight;
            const textClass =
              word.variant === 'outline'
                ? 'font-display font-extrabold uppercase tracking-[0.14em] ambient-word-outline'
                : word.variant === 'mono'
                  ? 'font-mono font-semibold uppercase tracking-[0.26em] text-[#6D28D9] dark:text-[#C4B5FD]'
                  : 'font-display font-bold uppercase tracking-[0.18em] text-[#4C1D95] dark:text-[#A855F7]';

            return (
              <div
                key={word.id}
                ref={(node) => {
                  wordRefs.current[word.id] = node;
                }}
                data-ambient-word={word.id}
                className={`absolute whitespace-nowrap md:will-change-transform ${
                  word.desktopOnly ? 'hidden md:block' : 'block'
                }`}
                style={{
                  left: `${word.xPct}%`,
                  top: `${word.yPct}%`,
                  opacity,
                  transform: `rotate(${word.rotate}deg)`,
                }}
              >
                <span className={textClass} style={{ fontSize: word.fontSize, lineHeight: 0.96 }}>
                  {word.text}
                </span>
              </div>
            );
          })}

          {visibleTokens.map((token) => (
            <div
              key={token.id}
              ref={(node) => {
                tokenRefs.current[token.id] = node;
              }}
              data-ambient-token={token.id}
              className={`absolute font-mono font-semibold tracking-[0.14em] md:will-change-transform ${
                token.desktopOnly ? 'hidden md:flex' : 'flex'
              } items-center justify-center rounded-lg border border-[#7C3AED]/20 bg-[#7C3AED]/[0.05] text-[#6D28D9] md:backdrop-blur-[2px] dark:border-[#A855F7]/22 dark:bg-[#7C3AED]/[0.08] dark:text-[#C4B5FD] ${
                token.size === 'md' ? 'px-2.5 py-1 text-[11px]' : 'px-2 py-0.5 text-[10px]'
              }`}
              style={{
                left: `${token.xPct}%`,
                top: `${token.yPct}%`,
                opacity: isDark ? 0.2 : 0.16,
              }}
            >
              {token.label}
            </div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Layer 4: Interactive particle network + magnetic attraction + soft purple pointer trail (desktop) */}
      {!lightweightMode && (
        <canvas
          ref={canvasRef}
          data-testid="ambient-tech-canvas"
          className="absolute inset-0 block h-full w-full"
        />
      )}
    </div>
  );
});
