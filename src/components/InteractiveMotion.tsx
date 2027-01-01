import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export interface MotionPreferences {
  reduced: boolean;
  touch: boolean;
  isMobile: boolean;
}

const DEFAULT_PREFS: MotionPreferences = {
  reduced: false,
  touch: false,
  isMobile: false,
};

let currentPrefs: MotionPreferences = DEFAULT_PREFS;
let storeInitialized = false;
const listeners = new Set<() => void>();

function readPrefsSnapshot(): MotionPreferences {
  if (typeof window === 'undefined' || !window.matchMedia) return DEFAULT_PREFS;
  return {
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    touch:
      window.matchMedia('(pointer: coarse)').matches ||
      (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0),
    isMobile: window.matchMedia('(max-width: 767px)').matches,
  };
}

function initPrefsStore() {
  if (storeInitialized || typeof window === 'undefined' || !window.matchMedia) return;
  storeInitialized = true;
  currentPrefs = readPrefsSnapshot();

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarseQuery = window.matchMedia('(pointer: coarse)');
  const mobileQuery = window.matchMedia('(max-width: 767px)');

  const notify = () => {
    const next = readPrefsSnapshot();
    if (
      next.reduced !== currentPrefs.reduced ||
      next.touch !== currentPrefs.touch ||
      next.isMobile !== currentPrefs.isMobile
    ) {
      currentPrefs = next;
      for (const listener of listeners) {
        listener();
      }
    }
  };

  reducedQuery.addEventListener('change', notify);
  coarseQuery.addEventListener('change', notify);
  mobileQuery.addEventListener('change', notify);
}

function subscribePrefs(listener: () => void) {
  initPrefsStore();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getPrefsSnapshot(): MotionPreferences {
  initPrefsStore();
  return currentPrefs;
}

function getServerPrefsSnapshot(): MotionPreferences {
  return DEFAULT_PREFS;
}

/**
 * Shared singleton motion/viewport preference hook.
 * Reads synchronously on first client render to avoid layout shifts or
 * wasted desktop effects flashing briefly on mobile devices.
 */
export function useMotionPreferences(): MotionPreferences {
  return useSyncExternalStore(subscribePrefs, getPrefsSnapshot, getServerPrefsSnapshot);
}

export function ScrollProgressBar() {
  const { reduced, isMobile } = useMotionPreferences();
  const { scrollYProgress } = useScroll();
  const springScaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-[#7C3AED] via-[#3B82F6] to-[#A78BFA] pointer-events-none"
      style={{ scaleX: isMobile ? scrollYProgress : springScaleX }}
    />
  );
}

export function CustomCursor() {
  const { reduced, touch, isMobile } = useMotionPreferences();
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const disabled = reduced || touch || isMobile;

  useEffect(() => {
    if (disabled) {
      document.documentElement.classList.remove('custom-cursor-active');
      return;
    }

    document.documentElement.classList.add('custom-cursor-active');
    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest(
        'a, button, [role="button"], input, textarea, select, [data-interactive="true"]',
      );
      setExpanded(Boolean(interactive));
    };

    const handleLeave = () => setVisible(false);

    const tick = () => {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`fixed top-0 left-0 z-[90] pointer-events-none rounded-full border transition-[width,height,background-color,border-color,opacity] duration-200 ease-out ${
          visible ? 'opacity-100' : 'opacity-0'
        } ${
          expanded
            ? 'h-12 w-12 border-[#7C3AED]/75 dark:border-[#A78BFA]/80 bg-[#7C3AED]/12 shadow-[0_0_24px_rgba(124,58,237,0.32)]'
            : 'h-8 w-8 border-[#7C3AED]/45 dark:border-[#A78BFA]/45 bg-[#7C3AED]/5 shadow-[0_0_16px_rgba(124,58,237,0.2)]'
        }`}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`fixed top-0 left-0 z-[91] pointer-events-none h-1.5 w-1.5 rounded-full bg-[#7C3AED] dark:bg-[#A78BFA] shadow-[0_0_10px_#7C3AED] dark:shadow-[0_0_10px_#A78BFA] transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </>
  );
}

export function MouseGlow() {
  const { reduced, touch, isMobile } = useMotionPreferences();
  const glowRef = useRef<HTMLDivElement | null>(null);

  const disabled = reduced || touch || isMobile;

  useEffect(() => {
    if (disabled) return;
    let rafId = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 3;
    let curX = targetX;
    let curY = targetY;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${curX - 320}px, ${curY - 320}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-0 h-[640px] w-[640px] rounded-full pointer-events-none opacity-65 dark:opacity-45 will-change-transform"
      style={{
        background: 'var(--mouse-glow)',
      }}
    />
  );
}

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.22,
  onClick,
  ...props
}: MagneticButtonProps) {
  const { reduced, touch, isMobile } = useMotionPreferences();
  const ref = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const staticMode = reduced || touch || isMobile;

  if (staticMode) {
    return (
      <button onClick={onClick} className={className} {...props}>
        {children}
      </button>
    );
  }

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({ x: dx * strength, y: dy * strength });
  };

  const handleLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, mass: 0.4 }}
      className={className}
      {...(props as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number;
}

export function TiltCard({
  children,
  className = '',
  onClick,
  maxTilt = 5,
}: TiltCardProps) {
  const { reduced, touch, isMobile } = useMotionPreferences();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const staticMode = reduced || touch || isMobile;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (staticMode || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * (maxTilt * 2),
      ry: (px - 0.5) * (maxTilt * 2),
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const onLeave = () => {
    if (staticMode) return;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={staticMode ? undefined : onMove}
      onMouseLeave={staticMode ? undefined : onLeave}
      onClick={onClick}
      data-interactive={onClick ? 'true' : undefined}
      style={
        staticMode
          ? undefined
          : {
              transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
              transition: tilt.active
                ? 'transform 90ms ease-out'
                : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
            }
      }
      className={`gradient-border-hover relative overflow-hidden ${className}`}
    >
      {!staticMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(124,58,237,0.16), transparent 60%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({ children, className = '', delay = 0, y = 24 }: RevealProps) {
  const { reduced, isMobile } = useMotionPreferences();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: isMobile ? Math.min(y, 14) : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: isMobile ? 0.38 : 0.65,
        delay: isMobile ? Math.min(delay, 0.08) : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParticleField() {
  const { reduced, touch, isMobile } = useMotionPreferences();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const disabled = reduced || touch || isMobile;

  useEffect(() => {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let inView = true;
    let paused = document.hidden;
    let isDark = document.documentElement.classList.contains('dark');
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const count = 42;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.6 + 0.6,
      alpha: Math.random() * 0.45 + 0.15,
    }));

    let mouseX = -999;
    let mouseY = -999;

    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    const handleMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? true;
        if (inView && !paused && rafId === 0) {
          rafId = window.requestAnimationFrame(draw);
        }
      },
      { threshold: 0.01 },
    );
    visibilityObserver.observe(canvas);

    const handleVisibilityChange = () => {
      paused = document.hidden;
      if (!paused && inView && rafId === 0) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const draw = () => {
      rafId = 0;
      if (paused || !inView) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 1) {
          p.x -= (dx / dist) * 0.2;
          p.y -= (dy / dist) * 0.2;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(167, 139, 250, ${p.alpha})`
          : `rgba(109, 40, 217, ${p.alpha * 0.6})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 115) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = isDark
              ? `rgba(124, 58, 237, ${(1 - d / 115) * 0.14})`
              : `rgba(59, 130, 246, ${(1 - d / 115) * 0.14})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      themeObserver.disconnect();
      visibilityObserver.disconnect();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
    />
  );
}
