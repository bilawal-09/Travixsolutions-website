declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID_PATTERN = /^G-[A-Z0-9]{6,16}$/;
const GSC_TOKEN_PATTERN = /^[A-Za-z0-9_-]{12,128}$/;

let activeGaId: string | null = null;

export function applySearchConsoleVerification(rawToken?: string): void {
  if (typeof document === 'undefined') return;
  const token = (rawToken ?? import.meta.env.VITE_GSC_VERIFICATION ?? '').trim();
  if (!token || !GSC_TOKEN_PATTERN.test(token)) return;

  let meta = document.head.querySelector(
    'meta[name="google-site-verification"]',
  ) as HTMLMetaElement | null;
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'google-site-verification';
    document.head.appendChild(meta);
  }
  meta.content = token;
}

export function initGoogleAnalytics(rawMeasurementId?: string): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (activeGaId) return true;

  const measurementId = (
    rawMeasurementId ??
    import.meta.env.VITE_GA_MEASUREMENT_ID ??
    ''
  ).trim();
  if (!measurementId || !GA_ID_PATTERN.test(measurementId)) return false;

  activeGaId = measurementId;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: false,
    anonymize_ip: true,
  });

  if (!document.getElementById('travix-ga4-script')) {
    const script = document.createElement('script');
    script.id = 'travix-ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }
  return true;
}

export function trackPageView(path: string, title: string): void {
  if (!activeGaId || typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title,
    page_location: `${window.location.origin}${path}`,
  });
}
