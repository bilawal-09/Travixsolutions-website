import React, { useState } from 'react';
import { CheckCircle2, Loader2, MessageCircle, Send } from 'lucide-react';
import { BUDGET_OPTIONS, SERVICES } from '../data/siteContent';
import { submitLead } from '../lib/firebase';
import { formatWhatsAppUrl, validateInquiryForm } from '../utils/validation';
import { MagneticButton } from './InteractiveMotion';

interface InquiryFormProps {
  source: 'contact' | 'quote';
  defaultService?: string;
  whatsappNumber: string;
  companyName: string;
  compact?: boolean;
}

export function InquiryForm({
  source,
  defaultService = '',
  whatsappNumber,
  companyName,
  compact = false,
}: InquiryFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState(defaultService || SERVICES[0].title);
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedName, setSubmittedName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateInquiryForm({
      fullName,
      email,
      phone,
      companyName: company,
      service,
      budget,
      description,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitLead({
        fullName,
        email,
        phone,
        companyName: company,
        service,
        budget,
        description,
        source,
      });
      setSubmittedName(fullName.trim());
      setFullName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setDescription('');
    } catch {
      setSubmitError(
        'We could not save your inquiry right now. Please try again or reach us directly via WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedName) {
    return (
      <div className="rounded-2xl border border-[#7C3AED]/30 dark:border-[#A78BFA]/30 bg-[var(--bg-surface)] p-8 text-center">
        <span className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#7C3AED]/15 text-[var(--text-accent)]">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <h3 className="text-2xl font-semibold text-[var(--text-primary)] mb-2">
          Inquiry Received
        </h3>
        <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto leading-relaxed mb-6">
          Thank you, {submittedName}. Your project details have been saved securely and our team will follow up at the email address you provided.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setSubmittedName('')}
            className="rounded-xl border border-[var(--border-default)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[#7C3AED]/60 dark:hover:border-[#A78BFA]/60 transition-colors"
          >
            Send Another Inquiry
          </button>
          <a
            href={formatWhatsAppUrl(
              whatsappNumber,
              `Hi ${companyName}, I just submitted a project inquiry regarding ${service}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED]/12 border border-[#7C3AED]/35 px-4 py-2.5 text-sm font-medium text-[var(--text-accent)] hover:bg-[#7C3AED]/20 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  const inputBase =
    'w-full rounded-xl border bg-[var(--bg-input)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] transition-all duration-200 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.18)] focus:outline-none';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${source}-fullName`} className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            Full Name *
          </label>
          <input
            id={`${source}-fullName`}
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className={`${inputBase} ${errors.fullName ? 'border-rose-500/70' : 'border-[var(--border-default)] hover:border-[#7C3AED]/45 dark:hover:border-[#A78BFA]/35'}`}
          />
          {errors.fullName && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor={`${source}-email`} className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            Email Address *
          </label>
          <input
            id={`${source}-email`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={`${inputBase} ${errors.email ? 'border-rose-500/70' : 'border-[var(--border-default)] hover:border-[#7C3AED]/45 dark:hover:border-[#A78BFA]/35'}`}
          />
          {errors.email && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email}</p>}
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${source}-phone`} className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Phone Number
            </label>
            <input
              id={`${source}-phone`}
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 000 0000 (optional)"
              className={`${inputBase} border-[var(--border-default)] hover:border-[#7C3AED]/45 dark:hover:border-[#A78BFA]/35`}
            />
          </div>

          <div>
            <label htmlFor={`${source}-company`} className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Company Name
            </label>
            <input
              id={`${source}-company`}
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company or brand (optional)"
              className={`${inputBase} border-[var(--border-default)] hover:border-[#7C3AED]/45 dark:hover:border-[#A78BFA]/35`}
            />
          </div>
        </div>
      )}

      <div className={`grid grid-cols-1 gap-4 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div>
          <label htmlFor={`${source}-service`} className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            Required Service *
          </label>
          <select
            id={`${source}-service`}
            value={service}
            onChange={(e) => setService(e.target.value)}
            className={`${inputBase} border-[var(--border-default)] hover:border-[#7C3AED]/45 dark:hover:border-[#A78BFA]/35`}
          >
            {SERVICES.map((s) => (
              <option key={s.slug} value={s.title} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {s.title}
              </option>
            ))}
            <option value="Multiple Services / Consultation" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
              Multiple Services / Consultation
            </option>
          </select>
          {errors.service && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.service}</p>}
        </div>

        {!compact && (
          <div>
            <label htmlFor={`${source}-budget`} className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Project Budget
            </label>
            <select
              id={`${source}-budget`}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className={`${inputBase} border-[var(--border-default)] hover:border-[#7C3AED]/45 dark:hover:border-[#A78BFA]/35`}
            >
              {BUDGET_OPTIONS.map((b) => (
                <option key={b} value={b} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {b}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div>
        <label htmlFor={`${source}-description`} className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
          Project Description *
        </label>
        <textarea
          id={`${source}-description`}
          rows={compact ? 4 : 5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell us about your goals, key features, and target timeline..."
          className={`${inputBase} resize-y ${errors.description ? 'border-rose-500/70' : 'border-[var(--border-default)] hover:border-[#7C3AED]/45 dark:hover:border-[#A78BFA]/35'}`}
        />
        {errors.description && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.description}</p>}
      </div>

      {submitError && (
        <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {submitError}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
        <MagneticButton
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-medium text-[#FAFAFA] shadow-[0_10px_28px_rgba(124,58,237,0.34)] hover:bg-[#6D28D9] disabled:opacity-60 transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending Inquiry...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              {source === 'quote' ? 'Request Custom Quote' : 'Send Project Inquiry'}
            </>
          )}
        </MagneticButton>

        <a
          href={formatWhatsAppUrl(
            whatsappNumber,
            `Hi ${companyName}, I would like to discuss a ${service} project.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] hover:border-[#7C3AED]/50 dark:hover:border-[#A78BFA]/50 hover:text-[var(--text-accent)] transition-colors"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp Us
        </a>
      </div>
    </form>
  );
}
