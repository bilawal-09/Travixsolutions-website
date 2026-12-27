import type { PageRoute } from '../types/site';

export type BackgroundPresetId =
  | 'home'
  | 'about'
  | 'services'
  | 'portfolio'
  | 'blog'
  | 'contact'
  | 'process'
  | 'quote';

export type AmbientTextVariant = 'solid' | 'outline' | 'mono';
export type AmbientGridStyle =
  | 'constellation'
  | 'orbital'
  | 'circuit'
  | 'digital-grid'
  | 'editorial'
  | 'network'
  | 'flow'
  | 'subtle-grid';

export interface AmbientWordItem {
  id: string;
  text: string;
  /** Percentage coordinates within the fixed viewport frame. */
  xPct: number;
  yPct: number;
  /** Responsive CSS font-size clamp value. */
  fontSize: string;
  /** Strictly within 0.05 – 0.20 range for subtle integrated depth. */
  opacityDark: number;
  opacityLight: number;
  /** Multi-layer scroll parallax factor (0.12 slow far layer → 0.85 foreground layer). */
  depth: number;
  /** Gentle ambient drift amplitude in px. */
  driftX: number;
  driftY: number;
  /** Drift cycle speed multiplier. */
  driftSpeed: number;
  phase: number;
  rotate: number;
  variant: AmbientTextVariant;
  /** Enables subtle magnetic attraction toward the mouse pointer. */
  magnetic: boolean;
  /** Hides secondary edge words on compact mobile screens to avoid clutter. */
  desktopOnly?: boolean;
}

export interface AmbientTokenItem {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  depth: number;
  phase: number;
  driftX: number;
  driftY: number;
  size: 'sm' | 'md';
  magnetic: boolean;
  desktopOnly?: boolean;
}

export interface BackgroundPresetConfig {
  id: BackgroundPresetId;
  gridStyle: AmbientGridStyle;
  particleCountDesktop: number;
  particleCountMobile: number;
  connectionDistanceDesktop: number;
  connectionDistanceMobile: number;
  glowPositionA: { xPct: number; yPct: number };
  glowPositionB: { xPct: number; yPct: number };
  words: AmbientWordItem[];
  tokens: AmbientTokenItem[];
}

export function resolveBackgroundPreset(page: PageRoute['page']): BackgroundPresetId | null {
  switch (page) {
    case 'home':
      return 'home';
    case 'about':
      return 'about';
    case 'services':
    case 'service-detail':
      return 'services';
    case 'portfolio':
    case 'project-detail':
      return 'portfolio';
    case 'blog':
      return 'blog';
    case 'contact':
      return 'contact';
    case 'process':
      return 'process';
    case 'quote':
      return 'quote';
    case 'admin':
      return null;
  }
}

export const BACKGROUND_PRESETS: Record<BackgroundPresetId, BackgroundPresetConfig> = {
  home: {
    id: 'home',
    gridStyle: 'constellation',
    particleCountDesktop: 44,
    particleCountMobile: 18,
    connectionDistanceDesktop: 140,
    connectionDistanceMobile: 105,
    glowPositionA: { xPct: 18, yPct: 22 },
    glowPositionB: { xPct: 82, yPct: 76 },
    words: [
      {
        id: 'home-brand-main',
        text: 'TRAVIX SOLUTIONS',
        xPct: -4,
        yPct: 74,
        fontSize: 'clamp(3.6rem, 11vw, 10.5rem)',
        opacityDark: 0.085,
        opacityLight: 0.065,
        depth: 0.16,
        driftX: 16,
        driftY: 10,
        driftSpeed: 0.28,
        phase: 0.4,
        rotate: -2,
        variant: 'outline',
        magnetic: false,
      },
      {
        id: 'home-brand-top',
        text: 'TRAVIX SOLUTIONS',
        xPct: 58,
        yPct: 8,
        fontSize: 'clamp(1.25rem, 2.4vw, 2.1rem)',
        opacityDark: 0.11,
        opacityLight: 0.075,
        depth: 0.34,
        driftX: 14,
        driftY: 8,
        driftSpeed: 0.42,
        phase: 1.7,
        rotate: 0,
        variant: 'mono',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'home-innovation',
        text: 'INNOVATION',
        xPct: 4,
        yPct: 16,
        fontSize: 'clamp(1.8rem, 4.4vw, 3.8rem)',
        opacityDark: 0.08,
        opacityLight: 0.06,
        depth: 0.28,
        driftX: 18,
        driftY: 12,
        driftSpeed: 0.36,
        phase: 2.3,
        rotate: 0,
        variant: 'solid',
        magnetic: true,
      },
      {
        id: 'home-future',
        text: 'FUTURE TECHNOLOGY',
        xPct: 68,
        yPct: 86,
        fontSize: 'clamp(1.3rem, 2.6vw, 2.4rem)',
        opacityDark: 0.11,
        opacityLight: 0.075,
        depth: 0.46,
        driftX: 16,
        driftY: 10,
        driftSpeed: 0.39,
        phase: 3.1,
        rotate: -1,
        variant: 'outline',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'home-ai',
        text: 'ARTIFICIAL INTELLIGENCE',
        xPct: 72,
        yPct: 24,
        fontSize: 'clamp(0.95rem, 1.5vw, 1.35rem)',
        opacityDark: 0.14,
        opacityLight: 0.095,
        depth: 0.56,
        driftX: 22,
        driftY: 14,
        driftSpeed: 0.45,
        phase: 0.9,
        rotate: 0,
        variant: 'mono',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'home-build',
        text: 'BUILDING THE FUTURE',
        xPct: -1.5,
        yPct: 54,
        fontSize: 'clamp(0.95rem, 1.45vw, 1.3rem)',
        opacityDark: 0.1,
        opacityLight: 0.068,
        depth: 0.42,
        driftX: 8,
        driftY: 16,
        driftSpeed: 0.32,
        phase: 4.2,
        rotate: -90,
        variant: 'mono',
        magnetic: false,
        desktopOnly: true,
      },
      {
        id: 'home-nextgen',
        text: 'NEXT GENERATION',
        xPct: 74,
        yPct: 58,
        fontSize: 'clamp(1.2rem, 2.3vw, 2rem)',
        opacityDark: 0.09,
        opacityLight: 0.065,
        depth: 0.38,
        driftX: 15,
        driftY: 12,
        driftSpeed: 0.34,
        phase: 5.1,
        rotate: 0,
        variant: 'solid',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'home-nolimits',
        text: 'TECHNOLOGY WITHOUT LIMITS',
        xPct: 30,
        yPct: 91,
        fontSize: 'clamp(0.85rem, 1.3vw, 1.1rem)',
        opacityDark: 0.14,
        opacityLight: 0.09,
        depth: 0.52,
        driftX: 18,
        driftY: 8,
        driftSpeed: 0.41,
        phase: 2.8,
        rotate: 0,
        variant: 'mono',
        magnetic: false,
      },
    ],
    tokens: [
      { id: 'ht1', label: '</>', xPct: 88, yPct: 18, depth: 0.62, phase: 0.5, driftX: 12, driftY: 14, size: 'md', magnetic: true },
      { id: 'ht2', label: 'React', xPct: 6, yPct: 34, depth: 0.54, phase: 1.4, driftX: 10, driftY: 12, size: 'sm', magnetic: true, desktopOnly: true },
      { id: 'ht3', label: 'AI', xPct: 91, yPct: 44, depth: 0.72, phase: 2.6, driftX: 14, driftY: 12, size: 'md', magnetic: true },
      { id: 'ht4', label: '{ }', xPct: 14, yPct: 82, depth: 0.58, phase: 3.9, driftX: 10, driftY: 10, size: 'md', magnetic: true, desktopOnly: true },
      { id: 'ht5', label: 'JS', xPct: 90, yPct: 72, depth: 0.66, phase: 4.5, driftX: 12, driftY: 10, size: 'sm', magnetic: true },
      { id: 'ht6', label: 'const', xPct: 26, yPct: 12, depth: 0.48, phase: 5.4, driftX: 10, driftY: 8, size: 'sm', magnetic: false, desktopOnly: true },
    ],
  },
  about: {
    id: 'about',
    gridStyle: 'orbital',
    particleCountDesktop: 38,
    particleCountMobile: 16,
    connectionDistanceDesktop: 135,
    connectionDistanceMobile: 100,
    glowPositionA: { xPct: 78, yPct: 20 },
    glowPositionB: { xPct: 18, yPct: 74 },
    words: [
      {
        id: 'about-brand',
        text: 'TRAVIX SOLUTIONS',
        xPct: -3,
        yPct: 72,
        fontSize: 'clamp(3.2rem, 10vw, 9.5rem)',
        opacityDark: 0.085,
        opacityLight: 0.062,
        depth: 0.16,
        driftX: 14,
        driftY: 10,
        driftSpeed: 0.26,
        phase: 0.3,
        rotate: -1.5,
        variant: 'outline',
        magnetic: false,
      },
      {
        id: 'about-creative',
        text: 'CREATIVE THINKING',
        xPct: 58,
        yPct: 18,
        fontSize: 'clamp(1.6rem, 3.8vw, 3.4rem)',
        opacityDark: 0.09,
        opacityLight: 0.068,
        depth: 0.32,
        driftX: 18,
        driftY: 12,
        driftSpeed: 0.34,
        phase: 1.5,
        rotate: 0,
        variant: 'solid',
        magnetic: true,
      },
      {
        id: 'about-transform',
        text: 'DIGITAL TRANSFORMATION',
        xPct: 3,
        yPct: 11,
        fontSize: 'clamp(1rem, 1.7vw, 1.45rem)',
        opacityDark: 0.12,
        opacityLight: 0.072,
        depth: 0.44,
        driftX: 14,
        driftY: 8,
        driftSpeed: 0.38,
        phase: 2.7,
        rotate: 0,
        variant: 'mono',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'about-innovation',
        text: 'INNOVATION',
        xPct: 68,
        yPct: 52,
        fontSize: 'clamp(2rem, 4.8vw, 4.4rem)',
        opacityDark: 0.075,
        opacityLight: 0.055,
        depth: 0.26,
        driftX: 12,
        driftY: 14,
        driftSpeed: 0.3,
        phase: 3.9,
        rotate: 1.5,
        variant: 'outline',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'about-smart',
        text: 'SMART SOLUTIONS',
        xPct: 72,
        yPct: 90,
        fontSize: 'clamp(0.95rem, 1.5vw, 1.35rem)',
        opacityDark: 0.13,
        opacityLight: 0.075,
        depth: 0.52,
        driftX: 14,
        driftY: 8,
        driftSpeed: 0.42,
        phase: 4.8,
        rotate: 0,
        variant: 'mono',
        magnetic: true,
      },
    ],
    tokens: [
      { id: 'at1', label: '◈', xPct: 88, yPct: 30, depth: 0.62, phase: 0.4, driftX: 12, driftY: 14, size: 'md', magnetic: true },
      { id: 'at2', label: 'NEXT GEN', xPct: 6, yPct: 48, depth: 0.5, phase: 2.1, driftX: 10, driftY: 12, size: 'sm', magnetic: true, desktopOnly: true },
      { id: 'at3', label: 'AI', xPct: 12, yPct: 86, depth: 0.68, phase: 3.4, driftX: 12, driftY: 10, size: 'md', magnetic: true },
      { id: 'at4', label: '2026', xPct: 86, yPct: 74, depth: 0.58, phase: 4.7, driftX: 10, driftY: 10, size: 'sm', magnetic: false, desktopOnly: true },
    ],
  },
  services: {
    id: 'services',
    gridStyle: 'circuit',
    particleCountDesktop: 42,
    particleCountMobile: 16,
    connectionDistanceDesktop: 140,
    connectionDistanceMobile: 100,
    glowPositionA: { xPct: 22, yPct: 28 },
    glowPositionB: { xPct: 84, yPct: 68 },
    words: [
      {
        id: 'srv-web',
        text: 'WEB DEVELOPMENT',
        xPct: -2,
        yPct: 18,
        fontSize: 'clamp(2.2rem, 6.2vw, 5.8rem)',
        opacityDark: 0.085,
        opacityLight: 0.06,
        depth: 0.2,
        driftX: 18,
        driftY: 10,
        driftSpeed: 0.3,
        phase: 0.5,
        rotate: -1,
        variant: 'outline',
        magnetic: false,
      },
      {
        id: 'srv-sw',
        text: 'SOFTWARE DEVELOPMENT',
        xPct: 38,
        yPct: 78,
        fontSize: 'clamp(2.2rem, 5.6vw, 5.2rem)',
        opacityDark: 0.08,
        opacityLight: 0.058,
        depth: 0.22,
        driftX: 16,
        driftY: 12,
        driftSpeed: 0.33,
        phase: 1.8,
        rotate: 1,
        variant: 'outline',
        magnetic: false,
      },
      {
        id: 'srv-ai',
        text: 'AI AUTOMATION',
        xPct: 68,
        yPct: 32,
        fontSize: 'clamp(1.3rem, 2.8vw, 2.5rem)',
        opacityDark: 0.12,
        opacityLight: 0.08,
        depth: 0.44,
        driftX: 18,
        driftY: 12,
        driftSpeed: 0.4,
        phase: 2.9,
        rotate: 0,
        variant: 'mono',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'srv-brand',
        text: 'TRAVIX SOLUTIONS',
        xPct: 6,
        yPct: 54,
        fontSize: 'clamp(1.2rem, 2.1vw, 1.9rem)',
        opacityDark: 0.11,
        opacityLight: 0.075,
        depth: 0.38,
        driftX: 12,
        driftY: 14,
        driftSpeed: 0.31,
        phase: 3.7,
        rotate: 0,
        variant: 'solid',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'srv-smart',
        text: 'SMART SOLUTIONS',
        xPct: 12,
        yPct: 89,
        fontSize: 'clamp(0.95rem, 1.5vw, 1.3rem)',
        opacityDark: 0.14,
        opacityLight: 0.09,
        depth: 0.52,
        driftX: 14,
        driftY: 8,
        driftSpeed: 0.42,
        phase: 4.5,
        rotate: 0,
        variant: 'mono',
        magnetic: false,
      },
    ],
    tokens: [
      { id: 'st1', label: 'HTML', xPct: 87, yPct: 16, depth: 0.6, phase: 0.6, driftX: 12, driftY: 12, size: 'sm', magnetic: true },
      { id: 'st2', label: 'CSS', xPct: 90, yPct: 48, depth: 0.68, phase: 1.9, driftX: 12, driftY: 10, size: 'sm', magnetic: true, desktopOnly: true },
      { id: 'st3', label: 'React', xPct: 8, yPct: 36, depth: 0.55, phase: 3.1, driftX: 10, driftY: 12, size: 'md', magnetic: true, desktopOnly: true },
      { id: 'st4', label: '=>', xPct: 7, yPct: 72, depth: 0.66, phase: 4.2, driftX: 14, driftY: 12, size: 'md', magnetic: true },
      { id: 'st5', label: 'API', xPct: 91, yPct: 82, depth: 0.58, phase: 5.1, driftX: 10, driftY: 8, size: 'sm', magnetic: false },
    ],
  },
  portfolio: {
    id: 'portfolio',
    gridStyle: 'digital-grid',
    particleCountDesktop: 40,
    particleCountMobile: 16,
    connectionDistanceDesktop: 130,
    connectionDistanceMobile: 95,
    glowPositionA: { xPct: 82, yPct: 24 },
    glowPositionB: { xPct: 20, yPct: 80 },
    words: [
      {
        id: 'pf-brand',
        text: 'TRAVIX SOLUTIONS',
        xPct: -3,
        yPct: 78,
        fontSize: 'clamp(3.1rem, 9.5vw, 9rem)',
        opacityDark: 0.085,
        opacityLight: 0.06,
        depth: 0.16,
        driftX: 14,
        driftY: 10,
        driftSpeed: 0.25,
        phase: 0.2,
        rotate: -1,
        variant: 'outline',
        magnetic: false,
      },
      {
        id: 'pf-build',
        text: 'BUILDING THE FUTURE',
        xPct: 54,
        yPct: 16,
        fontSize: 'clamp(1.6rem, 3.8vw, 3.4rem)',
        opacityDark: 0.09,
        opacityLight: 0.065,
        depth: 0.3,
        driftX: 18,
        driftY: 10,
        driftSpeed: 0.34,
        phase: 1.6,
        rotate: 0,
        variant: 'solid',
        magnetic: true,
      },
      {
        id: 'pf-next',
        text: 'NEXT GENERATION',
        xPct: 4,
        yPct: 22,
        fontSize: 'clamp(1.1rem, 2.2vw, 2rem)',
        opacityDark: 0.11,
        opacityLight: 0.075,
        depth: 0.42,
        driftX: 14,
        driftY: 12,
        driftSpeed: 0.38,
        phase: 2.8,
        rotate: 0,
        variant: 'mono',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'pf-future',
        text: 'FUTURE TECHNOLOGY',
        xPct: 68,
        yPct: 56,
        fontSize: 'clamp(1.2rem, 2.4vw, 2.1rem)',
        opacityDark: 0.1,
        opacityLight: 0.07,
        depth: 0.46,
        driftX: 16,
        driftY: 10,
        driftSpeed: 0.37,
        phase: 4.1,
        rotate: 0,
        variant: 'outline',
        magnetic: true,
        desktopOnly: true,
      },
    ],
    tokens: [
      { id: 'pt1', label: 'UI/UX', xPct: 88, yPct: 36, depth: 0.6, phase: 0.8, driftX: 12, driftY: 10, size: 'sm', magnetic: true },
      { id: 'pt2', label: '[01]', xPct: 6, yPct: 48, depth: 0.56, phase: 2.0, driftX: 10, driftY: 12, size: 'sm', magnetic: true, desktopOnly: true },
      { id: 'pt3', label: 'GRID', xPct: 89, yPct: 72, depth: 0.66, phase: 3.3, driftX: 12, driftY: 10, size: 'sm', magnetic: true },
      { id: 'pt4', label: '< />', xPct: 12, yPct: 88, depth: 0.54, phase: 4.6, driftX: 10, driftY: 10, size: 'md', magnetic: false },
    ],
  },
  blog: {
    id: 'blog',
    gridStyle: 'editorial',
    particleCountDesktop: 34,
    particleCountMobile: 14,
    connectionDistanceDesktop: 125,
    connectionDistanceMobile: 95,
    glowPositionA: { xPct: 16, yPct: 24 },
    glowPositionB: { xPct: 86, yPct: 74 },
    words: [
      {
        id: 'blog-brand',
        text: 'TRAVIX SOLUTIONS',
        xPct: 62,
        yPct: 84,
        fontSize: 'clamp(1.6rem, 3.6vw, 3.2rem)',
        opacityDark: 0.09,
        opacityLight: 0.065,
        depth: 0.24,
        driftX: 14,
        driftY: 10,
        driftSpeed: 0.28,
        phase: 0.7,
        rotate: 0,
        variant: 'outline',
        magnetic: true,
      },
      {
        id: 'blog-nolimits',
        text: 'TECHNOLOGY WITHOUT LIMITS',
        xPct: -2,
        yPct: 18,
        fontSize: 'clamp(1.8rem, 4.6vw, 4.1rem)',
        opacityDark: 0.07,
        opacityLight: 0.052,
        depth: 0.18,
        driftX: 16,
        driftY: 8,
        driftSpeed: 0.27,
        phase: 1.9,
        rotate: -1,
        variant: 'outline',
        magnetic: false,
      },
      {
        id: 'blog-ai',
        text: 'ARTIFICIAL INTELLIGENCE',
        xPct: 68,
        yPct: 22,
        fontSize: 'clamp(0.95rem, 1.5vw, 1.35rem)',
        opacityDark: 0.13,
        opacityLight: 0.088,
        depth: 0.48,
        driftX: 14,
        driftY: 12,
        driftSpeed: 0.39,
        phase: 3.1,
        rotate: 0,
        variant: 'mono',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'blog-transform',
        text: 'DIGITAL TRANSFORMATION',
        xPct: 5,
        yPct: 64,
        fontSize: 'clamp(0.95rem, 1.5vw, 1.25rem)',
        opacityDark: 0.12,
        opacityLight: 0.082,
        depth: 0.42,
        driftX: 12,
        driftY: 14,
        driftSpeed: 0.35,
        phase: 4.3,
        rotate: 0,
        variant: 'mono',
        magnetic: false,
        desktopOnly: true,
      },
    ],
    tokens: [
      { id: 'bt1', label: 'HTML', xPct: 7, yPct: 36, depth: 0.54, phase: 0.5, driftX: 10, driftY: 12, size: 'sm', magnetic: true },
      { id: 'bt2', label: 'CSS', xPct: 90, yPct: 38, depth: 0.62, phase: 1.6, driftX: 12, driftY: 10, size: 'sm', magnetic: true },
      { id: 'bt3', label: 'JS', xPct: 89, yPct: 62, depth: 0.58, phase: 2.8, driftX: 12, driftY: 12, size: 'sm', magnetic: true, desktopOnly: true },
      { id: 'bt4', label: 'React', xPct: 8, yPct: 84, depth: 0.64, phase: 3.9, driftX: 10, driftY: 10, size: 'sm', magnetic: true },
      { id: 'bt5', label: '{ }', xPct: 91, yPct: 16, depth: 0.68, phase: 4.9, driftX: 10, driftY: 8, size: 'md', magnetic: true, desktopOnly: true },
    ],
  },
  contact: {
    id: 'contact',
    gridStyle: 'network',
    particleCountDesktop: 46,
    particleCountMobile: 18,
    connectionDistanceDesktop: 155,
    connectionDistanceMobile: 110,
    glowPositionA: { xPct: 24, yPct: 28 },
    glowPositionB: { xPct: 80, yPct: 64 },
    words: [
      {
        id: 'ct-brand',
        text: 'TRAVIX SOLUTIONS',
        xPct: -3,
        yPct: 74,
        fontSize: 'clamp(3.4rem, 10.5vw, 10rem)',
        opacityDark: 0.09,
        opacityLight: 0.065,
        depth: 0.16,
        driftX: 14,
        driftY: 10,
        driftSpeed: 0.28,
        phase: 0.4,
        rotate: -1.5,
        variant: 'outline',
        magnetic: false,
      },
      {
        id: 'ct-smart',
        text: 'SMART SOLUTIONS',
        xPct: 64,
        yPct: 18,
        fontSize: 'clamp(1.4rem, 3vw, 2.7rem)',
        opacityDark: 0.1,
        opacityLight: 0.072,
        depth: 0.34,
        driftX: 16,
        driftY: 12,
        driftSpeed: 0.36,
        phase: 1.7,
        rotate: 0,
        variant: 'solid',
        magnetic: true,
      },
      {
        id: 'ct-future',
        text: 'BUILDING THE FUTURE',
        xPct: 6,
        yPct: 20,
        fontSize: 'clamp(1rem, 1.9vw, 1.6rem)',
        opacityDark: 0.12,
        opacityLight: 0.082,
        depth: 0.44,
        driftX: 14,
        driftY: 10,
        driftSpeed: 0.4,
        phase: 2.9,
        rotate: 0,
        variant: 'mono',
        magnetic: true,
        desktopOnly: true,
      },
      {
        id: 'ct-inno',
        text: 'INNOVATION',
        xPct: 72,
        yPct: 54,
        fontSize: 'clamp(1.4rem, 2.8vw, 2.4rem)',
        opacityDark: 0.09,
        opacityLight: 0.065,
        depth: 0.38,
        driftX: 12,
        driftY: 12,
        driftSpeed: 0.34,
        phase: 4.1,
        rotate: 0,
        variant: 'outline',
        magnetic: true,
        desktopOnly: true,
      },
    ],
    tokens: [
      { id: 'ct1', label: '@', xPct: 88, yPct: 30, depth: 0.62, phase: 0.6, driftX: 10, driftY: 12, size: 'md', magnetic: true },
      { id: 'ct2', label: '24/7', xPct: 8, yPct: 48, depth: 0.54, phase: 2.2, driftX: 12, driftY: 10, size: 'sm', magnetic: true, desktopOnly: true },
      { id: 'ct3', label: 'AI', xPct: 90, yPct: 74, depth: 0.68, phase: 3.6, driftX: 12, driftY: 10, size: 'md', magnetic: true },
    ],
  },
  process: {
    id: 'process',
    gridStyle: 'flow',
    particleCountDesktop: 38,
    particleCountMobile: 16,
    connectionDistanceDesktop: 135,
    connectionDistanceMobile: 100,
    glowPositionA: { xPct: 18, yPct: 32 },
    glowPositionB: { xPct: 84, yPct: 72 },
    words: [
      {
        id: 'pr-sw',
        text: 'SOFTWARE DEVELOPMENT',
        xPct: -2,
        yPct: 78,
        fontSize: 'clamp(2.4rem, 6.8vw, 6.2rem)',
        opacityDark: 0.08,
        opacityLight: 0.058,
        depth: 0.16,
        driftX: 16,
        driftY: 10,
        driftSpeed: 0.27,
        phase: 0.4,
        rotate: -1,
        variant: 'outline',
        magnetic: false,
      },
      {
        id: 'pr-auto',
        text: 'AI AUTOMATION',
        xPct: 62,
        yPct: 18,
        fontSize: 'clamp(1.4rem, 3.2vw, 2.8rem)',
        opacityDark: 0.1,
        opacityLight: 0.072,
        depth: 0.34,
        driftX: 14,
        driftY: 12,
        driftSpeed: 0.36,
        phase: 1.8,
        rotate: 0,
        variant: 'solid',
        magnetic: true,
      },
      {
        id: 'pr-brand',
        text: 'TRAVIX SOLUTIONS',
        xPct: 6,
        yPct: 24,
        fontSize: 'clamp(1.05rem, 1.9vw, 1.65rem)',
        opacityDark: 0.12,
        opacityLight: 0.08,
        depth: 0.46,
        driftX: 14,
        driftY: 10,
        driftSpeed: 0.4,
        phase: 3.0,
        rotate: 0,
        variant: 'mono',
        magnetic: true,
        desktopOnly: true,
      },
    ],
    tokens: [
      { id: 'prt1', label: '01→06', xPct: 86, yPct: 36, depth: 0.58, phase: 0.7, driftX: 10, driftY: 12, size: 'sm', magnetic: true },
      { id: 'prt2', label: '{ }', xPct: 8, yPct: 54, depth: 0.62, phase: 2.3, driftX: 12, driftY: 10, size: 'md', magnetic: true, desktopOnly: true },
      { id: 'prt3', label: '=>', xPct: 89, yPct: 68, depth: 0.64, phase: 3.8, driftX: 12, driftY: 10, size: 'md', magnetic: true },
    ],
  },
  quote: {
    id: 'quote',
    gridStyle: 'subtle-grid',
    particleCountDesktop: 36,
    particleCountMobile: 16,
    connectionDistanceDesktop: 135,
    connectionDistanceMobile: 100,
    glowPositionA: { xPct: 76, yPct: 24 },
    glowPositionB: { xPct: 20, yPct: 78 },
    words: [
      {
        id: 'qt-brand',
        text: 'TRAVIX SOLUTIONS',
        xPct: -3,
        yPct: 78,
        fontSize: 'clamp(3rem, 9vw, 8.6rem)',
        opacityDark: 0.08,
        opacityLight: 0.058,
        depth: 0.16,
        driftX: 14,
        driftY: 10,
        driftSpeed: 0.27,
        phase: 0.5,
        rotate: -1,
        variant: 'outline',
        magnetic: false,
      },
      {
        id: 'qt-next',
        text: 'NEXT GENERATION',
        xPct: 62,
        yPct: 18,
        fontSize: 'clamp(1.4rem, 3vw, 2.7rem)',
        opacityDark: 0.1,
        opacityLight: 0.072,
        depth: 0.34,
        driftX: 16,
        driftY: 12,
        driftSpeed: 0.35,
        phase: 2.1,
        rotate: 0,
        variant: 'solid',
        magnetic: true,
      },
      {
        id: 'qt-smart',
        text: 'SMART SOLUTIONS',
        xPct: 6,
        yPct: 22,
        fontSize: 'clamp(1rem, 1.8vw, 1.5rem)',
        opacityDark: 0.12,
        opacityLight: 0.08,
        depth: 0.44,
        driftX: 12,
        driftY: 10,
        driftSpeed: 0.4,
        phase: 3.4,
        rotate: 0,
        variant: 'mono',
        magnetic: true,
        desktopOnly: true,
      },
    ],
    tokens: [
      { id: 'qtt1', label: 'AI', xPct: 88, yPct: 36, depth: 0.6, phase: 0.8, driftX: 10, driftY: 12, size: 'md', magnetic: true },
      { id: 'qtt2', label: '</>', xPct: 8, yPct: 54, depth: 0.58, phase: 2.4, driftX: 12, driftY: 10, size: 'md', magnetic: true, desktopOnly: true },
    ],
  },
};

/** Computes responsive particle count keeping mobile rendering light and crisp. */
export function computeParticleCount(isMobile: boolean, preset: BackgroundPresetConfig): number {
  return isMobile ? preset.particleCountMobile : preset.particleCountDesktop;
}

/**
 * Computes bidirectional scroll + pointer parallax offset for a background layer.
 * Smoothly moves both upward and downward as the user scrolls, bounded within a safe envelope
 * so typography remains elegantly framed across long pages.
 */
export function computeParallaxOffset(
  scrollY: number,
  pointerNormX: number,
  pointerNormY: number,
  depth: number,
  maxPointerShift = 28,
): { x: number; y: number } {
  const safeDepth = Math.max(0.05, Math.min(1, depth));
  const px = Math.max(-1, Math.min(1, pointerNormX));
  const py = Math.max(-1, Math.min(1, pointerNormY));
  // Continuous bounded multi-wave scroll offset ensures silky-smooth up/down parallax with zero jumps.
  const scrollShiftY =
    -Math.sin(scrollY * 0.0014) * 56 * safeDepth -
    (Math.cos(scrollY * 0.00055) - 1) * 24 * safeDepth;
  const scrollShiftX = Math.cos(scrollY * 0.0011) * 20 * safeDepth;

  return {
    x: scrollShiftX + px * maxPointerShift * safeDepth,
    y: scrollShiftY + py * (maxPointerShift * 0.8) * safeDepth,
  };
}

/**
 * Computes subtle magnetic attraction offset toward the mouse pointer within a given radius.
 * Returns { x: 0, y: 0 } outside the radius and caps cleanly at maxPull.
 */
export function computeMagneticOffset(
  dx: number,
  dy: number,
  radius = 220,
  maxPull = 14,
): { x: number; y: number } {
  const dist = Math.hypot(dx, dy);
  if (dist <= 0.001 || dist >= radius) {
    return { x: 0, y: 0 };
  }
  const strength = Math.pow(1 - dist / radius, 1.6);
  const pull = strength * maxPull;
  return {
    x: (dx / dist) * pull,
    y: (dy / dist) * pull,
  };
}
