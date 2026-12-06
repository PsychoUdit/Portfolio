import React, { useRef } from 'react';
import { ArrowDownRight, FileText, Mail, MessageCircle, Phone } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { buildWhatsAppLink } from '../utils/portfolioLogic';
import { SafeImage } from './SafeImage';

interface HeroProps {
  onOpenResume: () => void;
}

export function Hero({ onOpenResume }: HeroProps) {
  const portraitCardRef = useRef<HTMLDivElement>(null);
  const portraitGlossRef = useRef<HTMLDivElement>(null);

  const handlePortraitPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') {
      return;
    }
    const card = portraitCardRef.current;
    if (!card) {
      return;
    }
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      return;
    }

    const rect = card.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;

    const tiltY = nx * 8;
    const tiltX = -ny * 7;
    card.style.transform = `perspective(950px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(1.015, 1.015, 1)`;

    if (portraitGlossRef.current) {
      const px = ((nx + 0.5) * 100).toFixed(1);
      const py = ((ny + 0.5) * 100).toFixed(1);
      portraitGlossRef.current.style.opacity = '1';
      portraitGlossRef.current.style.background = `radial-gradient(circle 220px at ${px}% ${py}%, rgba(255, 240, 220, 0.28), transparent 72%)`;
    }
  };

  const handlePortraitPointerLeave = () => {
    if (portraitCardRef.current) {
      portraitCardRef.current.style.transform =
        'perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }
    if (portraitGlossRef.current) {
      portraitGlossRef.current.style.opacity = '0';
    }
  };

  return (
    <section
      id="home"
      className="overflow-x-clip pt-14 pb-20 sm:pt-18 lg:pt-24 lg:pb-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Staggered Editorial Identity */}
          <div className="lg:col-span-7">
            <p
              style={{ '--hero-delay': '40ms' } as React.CSSProperties}
              className="hero-stagger inline-flex items-center gap-2.5 text-sm font-medium text-[#9A6B3B] dark:text-[#D4A574]"
            >
              <span className="relative inline-flex h-2.5 w-2.5 items-center justify-center" aria-hidden="true">
                <span className="status-beacon-ring absolute inset-0 rounded-full bg-[#B07E49]/70 dark:bg-[#D4A574]/75" />
                <span className="relative h-2 w-2 rounded-full bg-[#9A6B3B] dark:bg-[#D4A574]" />
              </span>
              <span>{PROFILE.statusLine}</span>
            </p>

            <p
              style={{ '--hero-delay': '110ms' } as React.CSSProperties}
              className="hero-stagger mt-6 text-base font-medium text-stone-600 sm:text-lg dark:text-[#B8ADA2]"
            >
              {PROFILE.greeting}
            </p>

            <h1
              style={{ '--hero-delay': '175ms' } as React.CSSProperties}
              className="hero-stagger mt-1 font-display text-[clamp(2.75rem,5.2vw,4.25rem)] font-bold leading-[1.04] tracking-tight text-[#1C1917] text-balance dark:text-[#F5F0EA]"
            >
              {PROFILE.name}
            </h1>

            <p
              style={{ '--hero-delay': '245ms' } as React.CSSProperties}
              className="hero-stagger mt-3 font-display text-xl font-medium tracking-tight text-[#9A6B3B] sm:text-2xl dark:text-[#D4A574]"
            >
              {PROFILE.subtitle}
            </p>

            <p
              style={{ '--hero-delay': '300ms' } as React.CSSProperties}
              className="hero-stagger mt-2 font-mono text-xs text-stone-500 sm:text-[13px] dark:text-[#A99D91]"
            >
              {PROFILE.identityLine}
            </p>

            <p
              style={{ '--hero-delay': '355ms' } as React.CSSProperties}
              className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-[17px] dark:text-[#C5BBB0]"
            >
              {PROFILE.intro}
            </p>

            {/* Primary Actions: Projects, Resume & Contact */}
            <div
              style={{ '--hero-delay': '420ms' } as React.CSSProperties}
              className="hero-stagger mt-8 flex flex-wrap items-center gap-3"
            >
              <a
                href="#projects"
                className="btn-gold-sheen group inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#D4A574] px-6 py-2.5 text-sm font-semibold text-[#14110E] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E0B483] hover:shadow-[0_10px_24px_-10px_rgba(212,165,116,0.65)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] whitespace-nowrap shrink-0"
              >
                See My Work
                <ArrowDownRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={onOpenResume}
                className="group inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#1C1917] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B07E49] hover:text-[#9A6B3B] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.14] dark:bg-[#1B1815] dark:text-[#F5F0EA] dark:hover:border-[#D4A574]/60 dark:hover:text-[#D4A574] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText
                  className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-6"
                  aria-hidden="true"
                />
                View Resume
              </button>

              <a
                href="#contact"
                className="inline-flex min-h-[46px] items-center rounded-lg border border-stone-300 bg-transparent px-5 py-2.5 text-sm font-semibold text-[#1C1917] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B07E49] hover:text-[#9A6B3B] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.14] dark:text-[#F5F0EA] dark:hover:border-[#D4A574]/60 dark:hover:text-[#D4A574] whitespace-nowrap shrink-0"
              >
                Message Me
              </a>
            </div>

            {/* Labeled Direct Recruiter Links */}
            <div
              style={{ '--hero-delay': '490ms' } as React.CSSProperties}
              className="hero-stagger mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-stone-200/80 pt-5 text-sm dark:border-white/[0.08]"
              aria-label="Direct contact and social profiles"
            >
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Udit Chouhan on GitHub"
                className="inline-flex items-center gap-2 font-medium text-stone-700 transition-all duration-150 hover:-translate-y-0.5 hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#D9CFC4] dark:hover:text-[#D4A574]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
                </svg>
                GitHub
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Udit Chouhan on LinkedIn"
                className="inline-flex items-center gap-2 font-medium text-stone-700 transition-all duration-150 hover:-translate-y-0.5 hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#D9CFC4] dark:hover:text-[#D4A574]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                LinkedIn
              </a>

              <a
                href={buildWhatsAppLink(PROFILE.whatsappDigits, PROFILE.whatsappDefaultMessage)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message Udit Chouhan on WhatsApp"
                className="inline-flex items-center gap-2 font-medium text-stone-700 transition-all duration-150 hover:-translate-y-0.5 hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#D9CFC4] dark:hover:text-[#D4A574]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>

              <a
                href={`mailto:${PROFILE.email}`}
                aria-label="Send email to Udit Chouhan"
                className="inline-flex items-center gap-2 font-medium text-stone-700 transition-all duration-150 hover:-translate-y-0.5 hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#D9CFC4] dark:hover:text-[#D4A574]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email
              </a>

              <a
                href={PROFILE.phoneHref}
                aria-label="Call Udit Chouhan"
                className="inline-flex items-center gap-2 font-medium text-stone-700 transition-all duration-150 hover:-translate-y-0.5 hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#D9CFC4] dark:hover:text-[#D4A574]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call
              </a>
            </div>
          </div>

          {/* Right Column: Floating 3D Interactive Portrait Frame */}
          <div className="hero-portrait-enter flex justify-center lg:col-span-5 lg:justify-end">
            <div className="hero-portrait-float relative w-full max-w-[370px]">
              {/* Soft breathing warm ambient halo behind portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 rounded-[28px] bg-[radial-gradient(ellipse_at_center,rgba(212,165,116,0.22),transparent_70%)] blur-2xl dark:bg-[radial-gradient(ellipse_at_center,rgba(212,165,116,0.18),transparent_70%)]"
              />

              <div
                ref={portraitCardRef}
                onPointerMove={handlePortraitPointerMove}
                onPointerLeave={handlePortraitPointerLeave}
                className="w-full overflow-hidden rounded-2xl border border-[#B07E49]/30 bg-white p-2 shadow-[0_20px_48px_-24px_rgba(28,25,23,0.3)] transition-transform duration-300 ease-out dark:border-[#D4A574]/25 dark:bg-[#1B1815] dark:shadow-[0_24px_56px_-22px_rgba(0,0,0,0.72)]"
              >
                <div className="relative aspect-[4/4.5] w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#EDE6DC] via-[#E2D8CA] to-[#D1C4B3] dark:from-[#DDD4C8] dark:via-[#CFC4B6] dark:to-[#BEB1A1]">
                  <SafeImage
                    src={PROFILE.portraitSrc}
                    alt="Portrait of Udit Chouhan"
                    fallbackTitle={PROFILE.name}
                    fallbackSubtitle={PROFILE.subtitle}
                    className="h-full w-full"
                    imgClassName="h-full w-full object-cover object-[50%_22%] scale-[1.16] mix-blend-multiply contrast-[1.03]"
                  />
                  <div
                    ref={portraitGlossRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
