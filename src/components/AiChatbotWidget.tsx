import { memo, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bot,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  DollarSign,
  Globe,
  Mail,
  MessageSquare,
  Palette,
  PhoneCall,
  Rocket,
  RotateCcw,
  ShoppingCart,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import {
  CHATBOT_COPY,
  CHATBOT_OPTIONS,
  CHAT_EMAIL_URL,
  CHAT_WHATSAPP_URL,
  getChatbotOptionById,
  getFollowUpOptions,
  type ChatbotLanguage,
  type ChatbotOptionId,
} from '../data/predefinedChatbot';
import type { SiteConfig } from '../types/site';
import { useMotionPreferences } from './InteractiveMotion';

interface AiChatbotWidgetProps {
  config: SiteConfig;
  onNavigate?: (path: string) => void;
}

interface ChatEntry {
  id: string;
  role: 'bot' | 'user';
  kind: 'welcome' | 'choice' | 'answer';
  optionId?: ChatbotOptionId;
}

function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.52 2 2.04 6.48 2.04 12c0 1.76.46 3.48 1.34 5L2 22l5.13-1.35A9.96 9.96 0 0 0 12.04 22c5.52 0 10-4.48 10-10S17.56 2 12.04 2Zm0 18.18a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.05.8.81-2.97-.2-.31a8.17 8.17 0 0 1-1.25-4.38c0-4.51 3.67-8.18 8.18-8.18 4.51 0 8.18 3.67 8.18 8.18 0 4.51-3.67 8.18-8.2 8.18Zm4.49-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.17-.29.19-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.71-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.17 1.73 2.64 4.19 3.7.59.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.17-.47-.29Z" />
    </svg>
  );
}

function OptionIcon({ id, className = 'h-3.5 w-3.5' }: { id: ChatbotOptionId; className?: string }) {
  switch (id) {
    case 'services':
      return <Briefcase className={className} />;
    case 'web':
      return <Globe className={className} />;
    case 'mobile':
      return <Smartphone className={className} />;
    case 'graphic':
      return <Palette className={className} />;
    case 'ecommerce':
      return <ShoppingCart className={className} />;
    case 'pricing':
      return <DollarSign className={className} />;
    case 'start':
      return <Rocket className={className} />;
    case 'contact':
      return <PhoneCall className={className} />;
  }
}

function renderBidiSafeText(text: string) {
  const tokenPattern = /(\+\d{8,}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
  const parts = text.split(tokenPattern);
  if (parts.length === 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <bdi key={`${part}-${idx}`} dir="ltr">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export const AiChatbotWidget = memo(function AiChatbotWidget({ config }: AiChatbotWidgetProps) {
  const { reduced } = useMotionPreferences();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<ChatbotLanguage>('en');
  const [viewMode, setViewMode] = useState<'menu' | 'answer'>('menu');
  const [activeOptionId, setActiveOptionId] = useState<ChatbotOptionId | null>(null);
  const [entries, setEntries] = useState<ChatEntry[]>([
    { id: 'welcome-0', role: 'bot', kind: 'welcome' },
  ]);
  const counterRef = useRef(1);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const copy = CHATBOT_COPY[language];
  const isRtl = language === 'ur';

  useEffect(() => {
    if (!open || !scrollRef.current) return;
    if (viewMode === 'menu' && entries.length === 1) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    scrollRef.current.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, [open, entries, viewMode, language, reduced]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!config.enabled) {
    return null;
  }

  const nextId = (prefix: string) => {
    counterRef.current += 1;
    return `${prefix}-${counterRef.current}`;
  };

  const handleSelectOption = (optionId: ChatbotOptionId) => {
    setActiveOptionId(optionId);
    setViewMode('answer');
    setEntries((prev) => [
      ...prev,
      { id: nextId('user'), role: 'user', kind: 'choice', optionId },
      { id: nextId('bot'), role: 'bot', kind: 'answer', optionId },
    ]);
  };

  const handleBackToMenu = () => {
    setActiveOptionId(null);
    setViewMode('menu');
  };

  const handleReset = () => {
    setActiveOptionId(null);
    setViewMode('menu');
    setEntries([{ id: nextId('welcome'), role: 'bot', kind: 'welcome' }]);
  };

  const activeOption = activeOptionId ? getChatbotOptionById(activeOptionId) : undefined;
  const followUps = activeOption ? getFollowUpOptions(activeOption) : [];

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-modal="false"
            aria-label={`${copy.headerTitle} support chat`}
            initial={reduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 flex h-[min(590px,calc(100vh-6.75rem))] w-[calc(100vw-2rem)] sm:w-[400px] flex-col overflow-hidden rounded-2xl border border-[#7C3AED]/25 dark:border-[#A78BFA]/25 bg-[var(--bg-panel)] backdrop-blur-md md:backdrop-blur-xl shadow-[0_24px_70px_rgba(15,23,42,0.2)] dark:shadow-[0_24px_80px_rgba(0,0,0,0.78),0_0_40px_rgba(124,58,237,0.18)]"
          >
            {/* Header */}
            <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#3B82F6] text-white shadow-[0_0_18px_rgba(124,58,237,0.35)]">
                  <Bot className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-[var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
                    {copy.headerTitle}
                  </h2>
                  <p className="truncate text-[11px] font-medium text-[var(--text-accent)]">
                    {copy.headerSubtitle}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {/* Language Switcher: English / Urdu */}
                <div
                  role="group"
                  aria-label="Chat language"
                  className="mr-1 inline-flex rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-0.5 text-[11px] font-semibold"
                >
                  <button
                    type="button"
                    aria-pressed={language === 'en'}
                    onClick={() => setLanguage('en')}
                    className={`rounded-md px-2 py-1 transition-colors ${
                      language === 'en'
                        ? 'bg-[#7C3AED] text-white'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    aria-pressed={language === 'ur'}
                    onClick={() => setLanguage('ur')}
                    className={`rounded-md px-2 py-1 transition-colors ${
                      language === 'ur'
                        ? 'bg-[#7C3AED] text-white'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    اردو
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  aria-label={copy.resetLabel}
                  title={copy.resetLabel}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[#7C3AED]/10 hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={copy.closeLabel}
                  title={copy.closeLabel}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[#7C3AED]/10 hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            {/* Conversation body */}
            <div
              ref={scrollRef}
              dir={isRtl ? 'rtl' : 'ltr'}
              className="flex-1 space-y-2.5 overflow-y-auto bg-[var(--bg-primary)] px-3.5 py-3"
            >
              {entries.map((entry) => {
                if (entry.kind === 'welcome') {
                  return (
                    <div key={entry.id} className="flex items-start gap-2">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#7C3AED]/15 text-[var(--text-accent)]">
                        <Bot className="h-3.5 w-3.5" />
                      </span>
                      <div
                        className={`max-w-[88%] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-[13px] leading-snug text-[var(--text-primary)] shadow-[var(--card-shadow)] ${
                          isRtl ? 'rounded-tr-sm' : 'rounded-tl-sm'
                        }`}
                      >
                        {copy.welcomeMessage}
                      </div>
                    </div>
                  );
                }

                const opt = entry.optionId ? getChatbotOptionById(entry.optionId) : undefined;
                if (!opt) return null;

                if (entry.role === 'user') {
                  return (
                    <div key={entry.id} className="flex items-start justify-end gap-2">
                      <div
                        className={`max-w-[84%] rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#6366F1] px-3 py-1.5 text-[13px] font-medium text-white shadow-sm ${
                          isRtl ? 'rounded-tl-sm' : 'rounded-tr-sm'
                        }`}
                      >
                        {opt.label[language]}
                      </div>
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                        <User className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  );
                }

                return (
                  <motion.div
                    key={entry.id}
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-start gap-2"
                  >
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#7C3AED]/15 text-[var(--text-accent)]">
                      <Bot className="h-3.5 w-3.5" />
                    </span>
                    <div
                      className={`max-w-[88%] space-y-2 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2.5 text-[13px] leading-relaxed text-[var(--text-primary)] shadow-[var(--card-shadow)] ${
                        isRtl ? 'rounded-tr-sm' : 'rounded-tl-sm'
                      }`}
                    >
                      <p className="font-semibold text-[var(--text-accent)] text-xs">
                        {opt.label[language]}
                      </p>
                      <p className="text-[13px] text-[var(--text-primary)]">
                        {renderBidiSafeText(opt.answer[language])}
                      </p>
                      <ul className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2">
                        {opt.highlights[language].map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-accent)]" />
                            <span>{renderBidiSafeText(point)}</span>
                          </li>
                        ))}
                      </ul>
                      {opt.emphasizeContact && (
                        <div className="flex flex-wrap gap-2 pt-1.5">
                          <a
                            href={CHAT_WHATSAPP_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1FB858] whitespace-nowrap"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5" />
                            {copy.whatsappButton}
                          </a>
                          <a
                            href={CHAT_EMAIL_URL}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            {copy.emailButton}
                          </a>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {/* Main Menu Options OR Follow-ups + Back to Main Menu */}
              {viewMode === 'menu' ? (
                <div className="space-y-1.5 pt-0.5">
                  <p className="px-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                    {copy.menuPrompt}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {CHATBOT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(opt.id)}
                        className="group flex items-center justify-between gap-2 rounded-xl border border-[#7C3AED]/20 dark:border-[#A78BFA]/20 bg-[var(--bg-surface)] px-2.5 py-1.5 text-start text-[12.5px] font-medium text-[var(--text-primary)] shadow-[var(--card-shadow)] transition-all hover:border-[#7C3AED]/55 hover:bg-[#7C3AED]/8 dark:hover:border-[#A78BFA]/55 dark:hover:bg-[#7C3AED]/15"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED]/12 to-[#3B82F6]/12 text-[var(--text-accent)] transition-colors group-hover:from-[#7C3AED] group-hover:to-[#3B82F6] group-hover:text-white">
                            <OptionIcon id={opt.id} className="h-3.5 w-3.5" />
                          </span>
                          <span className="truncate">{opt.label[language]}</span>
                        </span>
                        <ChevronRight
                          className={`h-3.5 w-3.5 shrink-0 text-[var(--text-subtle)] transition-transform group-hover:text-[var(--text-accent)] ${
                            isRtl
                              ? 'rotate-180 group-hover:-translate-x-0.5'
                              : 'group-hover:translate-x-0.5'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 pt-1">
                  {followUps.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="px-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                        {copy.relatedHeading}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {followUps.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => handleSelectOption(f.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#7C3AED]/25 dark:border-[#A78BFA]/25 bg-[#7C3AED]/8 dark:bg-[#7C3AED]/12 px-2.5 py-1.5 text-xs font-medium text-[var(--text-accent)] transition-colors hover:bg-[#7C3AED]/18 hover:text-[var(--text-primary)]"
                          >
                            <OptionIcon id={f.id} className="h-3 w-3" />
                            {f.label[language]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleBackToMenu}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--card-shadow)] transition-colors hover:border-[#7C3AED]/55 hover:text-[var(--text-accent)]"
                  >
                    <ArrowLeft className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                    {copy.backToMenu}
                  </button>
                </div>
              )}
            </div>

            {/* Persistent Contact Action Footer */}
            <footer
              dir={isRtl ? 'rtl' : 'ltr'}
              className="shrink-0 space-y-2 border-t border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={CHAT_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1FB858]"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  {copy.whatsappButton}
                </a>
                <a
                  href={CHAT_EMAIL_URL}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] px-3 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {copy.emailButton}
                </a>
              </div>
              <p className="truncate whitespace-nowrap text-center text-[11px] leading-tight text-[var(--text-muted)]">
                {copy.footerStatus} · {copy.locationLine}
              </p>
            </footer>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Chat Launcher Icon */}
      <motion.button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        whileHover={reduced ? undefined : { scale: 1.06 }}
        whileTap={reduced ? undefined : { scale: 0.95 }}
        aria-label={open ? copy.closeLabel : copy.openLabel}
        aria-expanded={open}
        className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A78BFA]/40 bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-[#FAFAFA] shadow-[0_12px_34px_rgba(124,58,237,0.42)] transition-colors hover:from-[#6D28D9] hover:to-[#4F46E5]"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span
              key="close"
              initial={reduced ? false : { rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={reduced ? undefined : { rotate: 90, opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <X className="h-6 w-6" />
            </motion.span>
          ) : (
            <motion.span
              key="chat"
              initial={reduced ? false : { rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={reduced ? undefined : { rotate: -90, opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <MessageSquare className="h-6 w-6" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
});
