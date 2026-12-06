import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Send
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import {
  buildContactPayload,
  buildMailtoLink,
  buildWhatsAppLink,
  CONTACT_TOPICS,
  createSentMessageRecord,
  parseSentMessages,
  resolveContactEndpoint,
  validateContactForm,
  type ContactFormInput,
  type ContactTopic,
  type ContactValidationErrors,
  type SentMessageRecord
} from '../utils/portfolioLogic';
import { RevealOnScroll } from './RevealOnScroll';

export interface PreselectedInquiry {
  topic: ContactTopic;
  serviceTitle: string;
  nonce: number;
}

interface ContactSectionProps {
  onOpenResume: () => void;
  preselectedInquiry?: PreselectedInquiry | null;
}

const STORAGE_KEY = 'udit-portfolio-sent-messages';
const SUBMIT_TIMEOUT_MS = 10000;

export function ContactSection({
  onOpenResume,
  preselectedInquiry
}: ContactSectionProps) {
  const [form, setForm] = useState<ContactFormInput>({
    name: '',
    email: '',
    topic: null,
    message: ''
  });
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const [activeServiceContext, setActiveServiceContext] = useState<string | null>(null);
  const [lastSent, setLastSent] = useState<SentMessageRecord | null>(null);
  const [sentHistory, setSentHistory] = useState<SentMessageRecord[]>(() => {
    try {
      return parseSentMessages(localStorage.getItem(STORAGE_KEY));
    } catch {
      return [];
    }
  });
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sentHistory.slice(0, 5)));
    } catch {
      // ignore storage quota failures
    }
  }, [sentHistory]);

  // Apply service pre-selection when a visitor clicks a Services card CTA
  useEffect(() => {
    if (!preselectedInquiry) {
      return;
    }
    setLastSent(null);
    setDeliveryError(null);
    setForm((prev) => ({
      ...prev,
      topic: preselectedInquiry.topic
    }));
    setActiveServiceContext(preselectedInquiry.serviceTitle);

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 650);
    return () => window.clearTimeout(focusTimer);
  }, [preselectedInquiry]);

  const handleCopy = async (field: 'email' | 'phone', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // clipboard API fallback in restricted frames
    }
    setCopiedField(field);
    window.setTimeout(() => {
      setCopiedField((current) => (current === field ? null : current));
    }, 2200);
  };

  const toggleTopic = (topic: ContactTopic) => {
    setActiveServiceContext(null);
    setForm((prev) => ({
      ...prev,
      topic: prev.topic === topic ? null : topic
    }));
  };

  const handleFieldChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (deliveryError) {
      setDeliveryError(null);
    }
    setErrors((prev) => {
      if (!prev[name as keyof ContactValidationErrors]) {
        return prev;
      }
      const next = { ...prev };
      delete next[name as keyof ContactValidationErrors];
      return next;
    });
  };

  const submitForm = async () => {
    const validation = validateContactForm(form);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setDeliveryError(null);

    // Silently short-circuit automated bot submissions filling the hidden honeypot
    if (honeypot.trim().length > 0) {
      const record = createSentMessageRecord(form, new Date().toISOString(), 'sent');
      setLastSent(record);
      setForm({ name: '', email: '', topic: null, message: '' });
      setActiveServiceContext(null);
      return;
    }

    setIsSubmitting(true);
    const snapshot: ContactFormInput = { ...form };
    const endpoint = resolveContactEndpoint(
      PROFILE.email,
      import.meta.env.VITE_CONTACT_ENDPOINT
    );
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(buildContactPayload(snapshot)),
        signal: controller.signal
      });

      let parsedBody: { success?: boolean | string; ok?: boolean } | null = null;
      try {
        parsedBody = await response.json();
      } catch {
        // Some custom endpoints return empty 200/204 bodies
      }

      const explicitlyFailed =
        parsedBody !== null &&
        (parsedBody.success === false || parsedBody.success === 'false' || parsedBody.ok === false);

      if (!response.ok || explicitlyFailed) {
        throw new Error('Delivery endpoint rejected request');
      }

      const record = createSentMessageRecord(snapshot, new Date().toISOString(), 'sent');
      setLastSent(record);
      setSentHistory((prev) => [record, ...prev]);
      setForm({ name: '', email: '', topic: null, message: '' });
      setActiveServiceContext(null);
    } catch {
      setDeliveryError(
        'Could not reach the email delivery service right now. You can retry below, or send this exact message directly on WhatsApp or via your email app.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitForm();
  };

  const whatsappDirectHref = buildWhatsAppLink(
    PROFILE.whatsappDigits,
    PROFILE.whatsappDefaultMessage
  );

  return (
    <section id="contact" className="overflow-x-clip pt-6 pb-12 lg:pt-8">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Direct Contact Details, WhatsApp & Copy Controls */}
          <RevealOnScroll variant="slide-right" className="lg:col-span-5">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl dark:text-[#F5F0EA]">
              Let&apos;s Work Together
            </h2>

            <p className="mt-4 text-base leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
              Need a website for your business, have an app idea, or looking to hire a developer? Drop a message below or reach out on WhatsApp or email—I usually reply within a few hours.
            </p>

            <div className="mt-8 space-y-4">
              {/* WhatsApp Direct Row */}
              <a
                href={whatsappDirectHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#B07E49]/35 bg-[#D4A574]/10 px-4 py-3.5 transition-all duration-200 hover:translate-x-1 hover:border-[#B07E49] hover:bg-[#D4A574]/16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-[#D4A574]/30 dark:bg-[#D4A574]/[0.08] dark:hover:border-[#D4A574]/60 dark:hover:bg-[#D4A574]/[0.14]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <MessageCircle
                    className="h-4 w-4 shrink-0 text-[#9A6B3B] dark:text-[#D4A574]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-xs text-stone-600 dark:text-[#B8ADA2]">
                      WhatsApp · Fastest Reply
                    </p>
                    <p className="truncate text-sm font-semibold text-[#1C1917] transition-colors group-hover:text-[#9A6B3B] dark:text-[#F5F0EA] dark:group-hover:text-[#D4A574]">
                      Chat on WhatsApp
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#9A6B3B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-[#D4A574]"
                  aria-hidden="true"
                />
              </a>

              {/* Email Row with Copy Tooltip */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3.5 transition-all duration-200 hover:translate-x-1 hover:border-[#B07E49]/35 dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/30">
                <div className="flex min-w-0 items-center gap-3">
                  <Mail
                    className="h-4 w-4 shrink-0 text-[#9A6B3B] dark:text-[#D4A574]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-xs text-stone-500 dark:text-[#A99D91]">Email</p>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="block truncate text-sm font-medium text-[#1C1917] transition-colors hover:text-[#9A6B3B] dark:text-[#F5F0EA] dark:hover:text-[#D4A574]"
                    >
                      {PROFILE.email}
                    </a>
                  </div>
                </div>

                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy('email', PROFILE.email)}
                    aria-label="Copy email address"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-600 transition-colors hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:text-[#C5BBB0] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] cursor-pointer"
                  >
                    {copiedField === 'email' ? (
                      <Check className="h-4 w-4 text-[#9A6B3B] dark:text-[#D4A574]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  {copiedField === 'email' ? (
                    <span
                      role="status"
                      className="pointer-events-none absolute -top-9 right-0 rounded-md bg-[#1C1917] px-2.5 py-1 text-xs font-medium text-[#FAF8F5] shadow-sm dark:bg-[#D4A574] dark:text-[#14110E] whitespace-nowrap"
                    >
                      Copied
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Phone Row with Copy Tooltip */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3.5 transition-all duration-200 hover:translate-x-1 hover:border-[#B07E49]/35 dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/30">
                <div className="flex min-w-0 items-center gap-3">
                  <Phone
                    className="h-4 w-4 shrink-0 text-[#9A6B3B] dark:text-[#D4A574]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-xs text-stone-500 dark:text-[#A99D91]">Phone</p>
                    <a
                      href={PROFILE.phoneHref}
                      className="block font-mono text-sm font-medium text-[#1C1917] tabular-nums transition-colors hover:text-[#9A6B3B] dark:text-[#F5F0EA] dark:hover:text-[#D4A574]"
                    >
                      {PROFILE.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy('phone', PROFILE.phoneDisplay)}
                    aria-label="Copy phone number"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-600 transition-colors hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:text-[#C5BBB0] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] cursor-pointer"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="h-4 w-4 text-[#9A6B3B] dark:text-[#D4A574]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  {copiedField === 'phone' ? (
                    <span
                      role="status"
                      className="pointer-events-none absolute -top-9 right-0 rounded-md bg-[#1C1917] px-2.5 py-1 text-xs font-medium text-[#FAF8F5] shadow-sm dark:bg-[#D4A574] dark:text-[#14110E] whitespace-nowrap"
                    >
                      Copied
                    </span>
                  ) : null}
                </div>
              </div>

              {/* LinkedIn & Resume Quick-Access Row */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B07E49] dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-4 w-4 shrink-0 text-[#9A6B3B] dark:text-[#D4A574]"
                      aria-hidden="true"
                    >
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                    <div className="min-w-0">
                      <p className="text-xs text-stone-500 dark:text-[#A99D91]">LinkedIn</p>
                      <p className="truncate text-sm font-medium text-[#1C1917] transition-colors group-hover:text-[#9A6B3B] dark:text-[#F5F0EA] dark:group-hover:text-[#D4A574]">
                        Connect
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-stone-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#9A6B3B] dark:text-[#A99D91] dark:group-hover:text-[#D4A574]"
                    aria-hidden="true"
                  />
                </a>

                <button
                  type="button"
                  onClick={onOpenResume}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B07E49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/50 cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText
                      className="h-4 w-4 shrink-0 text-[#9A6B3B] dark:text-[#D4A574]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-stone-500 dark:text-[#A99D91]">Resume</p>
                      <p className="truncate text-sm font-medium text-[#1C1917] transition-colors group-hover:text-[#9A6B3B] dark:text-[#F5F0EA] dark:group-hover:text-[#D4A574]">
                        View / PDF
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#9A6B3B] dark:text-[#A99D91] dark:group-hover:text-[#D4A574]"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Location */}
              <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#1A1714]">
                <MapPin
                  className="h-4 w-4 shrink-0 text-[#9A6B3B] dark:text-[#D4A574]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs text-stone-500 dark:text-[#A99D91]">Based in</p>
                  <p className="text-sm font-medium text-[#1C1917] dark:text-[#F5F0EA]">
                    {PROFILE.location}
                  </p>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          {/* Right Column: Real-Delivery Contact Form */}
          <RevealOnScroll variant="zoom-spring" delayMs={120} className="lg:col-span-7">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/[0.08] dark:bg-[#1A1714]">
              {lastSent ? (
                <div role="status" aria-live="polite" className="py-4">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4A574]/20 text-[#9A6B3B] dark:text-[#D4A574]">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F5F0EA]">
                    Message sent, {lastSent.name}.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
                    Your inquiry is on its way to my inbox ({PROFILE.email}). Need a quicker answer? You can also continue the thread on WhatsApp.
                  </p>

                  <div className="mt-5 rounded-xl border border-stone-200 bg-[#FAF8F5] p-4 text-sm dark:border-white/[0.08] dark:bg-[#12100E]">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-[#A99D91]">
                      <span>{lastSent.topic ?? 'General Inquiry'}</span>
                      <span className="font-mono tabular-nums">{lastSent.id}</span>
                    </div>
                    <p className="mt-2 text-stone-700 dark:text-[#D9CFC4]">
                      {lastSent.message}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={buildWhatsAppLink(PROFILE.whatsappDigits, {
                        name: lastSent.name,
                        email: lastSent.email,
                        topic: lastSent.topic,
                        message: lastSent.message
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D4A574] px-5 py-2.5 text-sm font-semibold text-[#14110E] transition-colors hover:bg-[#E0B483] whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Continue on WhatsApp
                    </a>

                    <button
                      type="button"
                      onClick={() => setLastSent(null)}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#B07E49] dark:border-white/[0.12] dark:text-[#F5F0EA] dark:hover:border-[#D4A574]/50 whitespace-nowrap cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Honeypot anti-spam field */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="contact-company-website">Website</label>
                    <input
                      id="contact-company-website"
                      name="companyWebsite"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-[#1C1917] dark:text-[#F5F0EA]"
                      >
                        Your Name
                      </label>
                      <input
                        ref={nameInputRef}
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={form.name}
                        onChange={handleFieldChange}
                        placeholder="Aarav Sharma"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        className="mt-1.5 h-11 w-full rounded-lg border border-stone-300 bg-[#FAF8F5] px-3.5 text-sm text-[#1C1917] placeholder:text-stone-400 transition-colors focus:border-[#B07E49] focus:outline-none focus:ring-2 focus:ring-[#D4A574]/30 dark:border-white/[0.1] dark:bg-[#12100E] dark:text-[#F5F0EA] dark:placeholder:text-[#786D62] dark:focus:border-[#D4A574]"
                      />
                      {errors.name ? (
                        <p
                          id="contact-name-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                        >
                          {errors.name}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-[#1C1917] dark:text-[#F5F0EA]"
                      >
                        Your Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={handleFieldChange}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        className="mt-1.5 h-11 w-full rounded-lg border border-stone-300 bg-[#FAF8F5] px-3.5 text-sm text-[#1C1917] placeholder:text-stone-400 transition-colors focus:border-[#B07E49] focus:outline-none focus:ring-2 focus:ring-[#D4A574]/30 dark:border-white/[0.1] dark:bg-[#12100E] dark:text-[#F5F0EA] dark:placeholder:text-[#786D62] dark:focus:border-[#D4A574]"
                      />
                      {errors.email ? (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                        >
                          {errors.email}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Quick-Select Topics Above Message Box */}
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="block text-sm font-medium text-[#1C1917] dark:text-[#F5F0EA]">
                        What are you looking for?{' '}
                        <span className="font-normal text-stone-500 dark:text-[#A99D91]">
                          (Optional)
                        </span>
                      </span>
                      {activeServiceContext ? (
                        <span className="font-mono text-xs text-[#9A6B3B] dark:text-[#D4A574]">
                          Selected from {activeServiceContext}
                        </span>
                      ) : null}
                    </div>
                    <div
                      role="group"
                      aria-label="Quick select inquiry topic"
                      className="mt-2 flex flex-wrap gap-2"
                    >
                      {CONTACT_TOPICS.map((topic) => {
                        const isSelected = form.topic === topic;
                        return (
                          <button
                            key={topic}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => toggleTopic(topic)}
                            className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'border-[#D4A574] bg-[#D4A574]/15 text-[#8A5D30] shadow-xs dark:text-[#E5BC90]'
                                : 'border-stone-200 bg-[#FAF8F5] text-stone-600 hover:border-stone-300 hover:text-[#1C1917] dark:border-white/[0.1] dark:bg-[#12100E] dark:text-[#B8ADA2] dark:hover:border-white/[0.2] dark:hover:text-[#F5F0EA]'
                            }`}
                          >
                            {topic}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-[#1C1917] dark:text-[#F5F0EA]"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleFieldChange}
                      placeholder="Tell me a bit about your website, app idea, or role..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className="mt-1.5 w-full rounded-lg border border-stone-300 bg-[#FAF8F5] px-3.5 py-3 text-sm text-[#1C1917] placeholder:text-stone-400 transition-colors focus:border-[#B07E49] focus:outline-none focus:ring-2 focus:ring-[#D4A574]/30 dark:border-white/[0.1] dark:bg-[#12100E] dark:text-[#F5F0EA] dark:placeholder:text-[#786D62] dark:focus:border-[#D4A574]"
                    />
                    {errors.message ? (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                      >
                        {errors.message}
                      </p>
                    ) : null}
                  </div>

                  {/* Graceful Delivery Fallback Notice (preserves form input) */}
                  {deliveryError ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-amber-500/35 bg-amber-50/80 p-4 dark:border-amber-400/25 dark:bg-amber-950/25"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300"
                          aria-hidden="true"
                        />
                        <div className="text-xs leading-relaxed text-amber-950 dark:text-amber-100">
                          <p className="font-semibold">Direct delivery unavailable</p>
                          <p className="mt-1 text-amber-900/90 dark:text-amber-200/90">
                            {deliveryError}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => void submitForm()}
                              disabled={isSubmitting}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-700/30 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 transition-colors hover:border-amber-700 dark:border-amber-300/25 dark:bg-[#1A1714] dark:text-amber-100 dark:hover:border-amber-300/60 whitespace-nowrap cursor-pointer"
                            >
                              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                              Retry
                            </button>
                            <a
                              href={buildWhatsAppLink(PROFILE.whatsappDigits, form)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#D4A574] px-3 py-1.5 text-xs font-semibold text-[#14110E] transition-colors hover:bg-[#E0B483] whitespace-nowrap"
                            >
                              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Send via WhatsApp
                            </a>
                            <a
                              href={buildMailtoLink(PROFILE.email, form)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#B07E49] dark:border-white/[0.15] dark:bg-[#1A1714] dark:text-[#F5F0EA] dark:hover:border-[#D4A574]/50 whitespace-nowrap"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              Open in Email App
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-gold-sheen group inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#D4A574] px-6 py-2.5 text-sm font-semibold text-[#14110E] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E0B483] hover:shadow-[0_10px_24px_-10px_rgba(212,165,116,0.65)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] disabled:opacity-70 whitespace-nowrap cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                          Send Message
                        </>
                      )}
                    </button>

                    {sentHistory.length > 0 ? (
                      <span className="font-mono text-xs text-stone-500 tabular-nums dark:text-[#A99D91]">
                        {sentHistory.length} sent inquiry
                        {sentHistory.length === 1 ? '' : 's'}
                      </span>
                    ) : (
                      <span className="text-xs text-stone-500 dark:text-[#A99D91]">
                        Delivered straight to {PROFILE.email}
                      </span>
                    )}
                  </div>
                </form>
              )}
            </div>
          </RevealOnScroll>
        </div>

        {/* Clean Footer */}
        <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-stone-200 pt-8 text-sm text-stone-500 sm:flex-row sm:items-center dark:border-white/[0.08] dark:text-[#A99D91]">
          <p>&copy; 2026 {PROFILE.name}</p>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#1C1917] dark:hover:text-[#F5F0EA]"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#1C1917] dark:hover:text-[#F5F0EA]"
            >
              LinkedIn
            </a>
            <a
              href={whatsappDirectHref}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#1C1917] dark:hover:text-[#F5F0EA]"
            >
              WhatsApp
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="transition-colors hover:text-[#1C1917] dark:hover:text-[#F5F0EA]"
            >
              Email
            </a>
            <button
              type="button"
              onClick={onOpenResume}
              className="transition-colors hover:text-[#1C1917] dark:hover:text-[#F5F0EA] cursor-pointer"
            >
              Resume
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
