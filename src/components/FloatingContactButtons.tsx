import { motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import { useMotionPreferences } from './InteractiveMotion';

interface FloatingContactButtonsProps {
  aboveChatWidget?: boolean;
}

const WHATSAPP_URL = 'https://wa.me/923426434356';
const EMAIL_URL = 'mailto:travixsolutions@gmail.com';

function WhatsAppIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.04 2C6.52 2 2.04 6.48 2.04 12c0 1.76.46 3.48 1.34 5L2 22l5.13-1.35A9.96 9.96 0 0 0 12.04 22c5.52 0 10-4.48 10-10S17.56 2 12.04 2Zm0 18.18a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.05.8.81-2.97-.2-.31a8.17 8.17 0 0 1-1.25-4.38c0-4.51 3.67-8.18 8.18-8.18 4.51 0 8.18 3.67 8.18 8.18 0 4.51-3.67 8.18-8.2 8.18Zm4.49-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.17-.29.19-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.71-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.17 1.73 2.64 4.19 3.7.59.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.17-.47-.29Z" />
    </svg>
  );
}

export function FloatingContactButtons({
  aboveChatWidget = true,
}: FloatingContactButtonsProps) {
  const { reduced } = useMotionPreferences();

  return (
    <div
      aria-label="Quick contact options"
      className={`pointer-events-none fixed right-5 z-[50] flex w-14 flex-col items-center gap-2.5 sm:gap-3 ${
        aboveChatWidget ? 'bottom-[90px] sm:bottom-[92px]' : 'bottom-5'
      }`}
    >
      {/* WhatsApp Floating Button */}
      <motion.div
        initial={reduced ? false : { opacity: 0, x: 24, scale: 0.85 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="group relative flex items-center"
      >
        <span
          role="tooltip"
          className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-[var(--card-shadow-hover)] translate-x-1.5 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100 sm:block"
        >
          Chat on WhatsApp
        </span>
        <motion.a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          whileHover={reduced ? undefined : { scale: 1.09, y: -2 }}
          whileTap={reduced ? undefined : { scale: 0.94 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#25D366] text-white shadow-[0_8px_24px_-4px_rgba(37,211,102,0.55)] transition-all duration-200 hover:bg-[#20BD5A] hover:shadow-[0_12px_30px_-2px_rgba(37,211,102,0.75)] focus-visible:outline-[#25D366] sm:h-12 sm:w-12"
        >
          <WhatsAppIcon className="h-[22px] w-[22px] sm:h-6 sm:w-6" />
        </motion.a>
      </motion.div>

      {/* Email Floating Button */}
      <motion.div
        initial={reduced ? false : { opacity: 0, x: 24, scale: 0.85 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.46, ease: [0.16, 1, 0.3, 1] }}
        className="group relative flex items-center"
      >
        <span
          role="tooltip"
          className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-[var(--card-shadow-hover)] translate-x-1.5 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100 sm:block"
        >
          Send us an Email
        </span>
        <motion.a
          href={EMAIL_URL}
          aria-label="Send us an Email"
          whileHover={reduced ? undefined : { scale: 1.09, y: -2 }}
          whileTap={reduced ? undefined : { scale: 0.94 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-[#7C3AED] to-[#3B82F6] text-white shadow-[0_8px_24px_-4px_rgba(124,58,237,0.5)] transition-all duration-200 hover:from-[#6D28D9] hover:to-[#2563EB] hover:shadow-[0_12px_30px_-2px_rgba(59,130,246,0.7)] focus-visible:outline-[var(--text-accent)] sm:h-12 sm:w-12"
        >
          <Mail className="h-[19px] w-[19px] sm:h-[21px] sm:w-[21px]" />
        </motion.a>
      </motion.div>
    </div>
  );
}
