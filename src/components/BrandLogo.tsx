export type BrandLogoSize = 'nav' | 'footer' | 'admin' | 'compact';
export type BrandLogoTone = 'auto' | 'dark' | 'light';

interface ForwardTSymbolProps {
  className?: string;
  tone?: BrandLogoTone;
  label?: string;
}

/**
 * Official Forward T brand symbol for TRAVIX SOLUTIONS.
 * Exact vector geometry extracted from "01 Forward T" brand sheet:
 * - ViewBox: 284 x 248 (aspect ratio 1.145 : 1)
 * - Crossbar: flat top/left, matching 45° bottom-right cut (#09090B light / #FFFFFF dark)
 * - Stem: centered Royal Purple (#7C3AED), matching 45° bottom-right cut, 23-unit gap
 */
export function ForwardTSymbol({
  className = 'h-7 w-auto',
  tone = 'auto',
  label,
}: ForwardTSymbolProps) {
  const crossbarClass =
    tone === 'dark'
      ? 'fill-[#FFFFFF]'
      : tone === 'light'
        ? 'fill-[#09090B]'
        : 'fill-[#09090B] dark:fill-[#FFFFFF]';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 284 248"
      fill="none"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`shrink-0 ${className}`}
    >
      <polygon points="0,0 284,0 221,63 0,63" className={crossbarClass} />
      <polygon points="110,86 174,86 174,184 110,248" fill="#7C3AED" />
    </svg>
  );
}

interface BrandLogoProps {
  name?: string;
  size?: BrandLogoSize;
  tone?: BrandLogoTone;
  showWordmark?: boolean;
  className?: string;
}

const SIZE_STYLES: Record<
  BrandLogoSize,
  { symbol: string; wordmark: string; gap: string }
> = {
  nav: {
    symbol: 'h-[26px] sm:h-[29px] w-auto',
    wordmark: 'text-[17px] sm:text-[19px] lg:text-[20px] tracking-[-0.025em]',
    gap: 'gap-2.5 sm:gap-3',
  },
  footer: {
    symbol: 'h-[30px] sm:h-[34px] w-auto',
    wordmark: 'text-[20px] sm:text-[22px] tracking-[-0.025em]',
    gap: 'gap-3',
  },
  admin: {
    symbol: 'h-[28px] w-auto',
    wordmark: 'text-[19px] tracking-[-0.025em]',
    gap: 'gap-2.5',
  },
  compact: {
    symbol: 'h-[22px] w-auto',
    wordmark: 'text-[15px] tracking-[-0.02em]',
    gap: 'gap-2',
  },
};

export function BrandLogo({
  name = 'TRAVIX SOLUTIONS',
  size = 'nav',
  tone = 'auto',
  showWordmark = true,
  className = '',
}: BrandLogoProps) {
  const styles = SIZE_STYLES[size];
  const wordmarkColor =
    tone === 'dark'
      ? 'text-[#FFFFFF]'
      : tone === 'light'
        ? 'text-[#09090B]'
        : 'text-[#09090B] dark:text-[#FFFFFF]';

  // Official PDF horizontal lockup: "Travix" bold + "Solutions" regular.
  // Fall back gracefully if a custom name is ever configured in admin.
  const normalized = name.trim().replace(/\s+/g, ' ');
  const isOfficialName = /^travix\s*solutions$/i.test(normalized);

  return (
    <span
      className={`group inline-flex items-center whitespace-nowrap shrink-0 select-none ${styles.gap} ${className}`}
    >
      <ForwardTSymbol
        tone={tone}
        className={`${styles.symbol} transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transform-none`}
      />
      {showWordmark && (
        <span
          className={`font-[var(--font-body)] leading-none transition-colors duration-200 group-hover:text-[var(--text-accent)] ${styles.wordmark} ${wordmarkColor}`}
        >
          {isOfficialName ? (
            <>
              <span className="font-bold">Travix</span>{' '}
              <span className="font-normal">Solutions</span>
            </>
          ) : (
            <span className="font-semibold">{normalized}</span>
          )}
        </span>
      )}
    </span>
  );
}
