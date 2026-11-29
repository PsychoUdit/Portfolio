import React from 'react';
import { ArrowDownRight, FileText, Mail, Phone } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { SafeImage } from './SafeImage';

interface HeroProps {
  onOpenResume: () => void;
}

export function Hero({ onOpenResume }: HeroProps) {
  return (
    <section id="home" className="pt-14 pb-20 sm:pt-18 lg:pt-24 lg:pb-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Clear Professional Identity */}
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-[#9A6B3B] dark:text-[#D4A574]">
              <span aria-hidden="true">●</span>
              <span>{PROFILE.statusLine}</span>
            </p>

            <p className="mt-6 text-base font-medium text-stone-600 sm:text-lg dark:text-[#B8ADA2]">
              {PROFILE.greeting}
            </p>

            <h1 className="mt-1 font-display text-[clamp(2.75rem,5.2vw,4.25rem)] font-bold leading-[1.04] tracking-tight text-[#1C1917] text-balance dark:text-[#F5F0EA]">
              {PROFILE.name}
            </h1>

            <p className="mt-3 font-display text-xl font-medium tracking-tight text-[#9A6B3B] sm:text-2xl dark:text-[#D4A574]">
              {PROFILE.subtitle}
            </p>

            <p className="mt-2 font-mono text-xs text-stone-500 sm:text-[13px] dark:text-[#A99D91]">
              {PROFILE.identityLine}
            </p>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-[17px] dark:text-[#C5BBB0]">
              {PROFILE.intro}
            </p>

            {/* Primary Actions: Projects, Resume & Contact */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#D4A574] px-6 py-2.5 text-sm font-semibold text-[#14110E] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#E0B483] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] whitespace-nowrap shrink-0"
              >
                See My Work
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#1C1917] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.14] dark:bg-[#1B1815] dark:text-[#F5F0EA] dark:hover:border-[#D4A574]/60 dark:hover:text-[#D4A574] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                View Resume
              </button>

              <a
                href="#contact"
                className="inline-flex min-h-[46px] items-center rounded-lg border border-stone-300 bg-transparent px-5 py-2.5 text-sm font-semibold text-[#1C1917] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.14] dark:text-[#F5F0EA] dark:hover:border-[#D4A574]/60 dark:hover:text-[#D4A574] whitespace-nowrap shrink-0"
              >
                Message Me
              </a>
            </div>

            {/* Labeled Direct Recruiter Links */}
            <div
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-stone-200/80 pt-5 text-sm dark:border-white/[0.08]"
              aria-label="Direct contact and social profiles"
            >
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Udit Chouhan on GitHub"
                className="inline-flex items-center gap-2 font-medium text-stone-700 transition-colors hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#D9CFC4] dark:hover:text-[#D4A574]"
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
                className="inline-flex items-center gap-2 font-medium text-stone-700 transition-colors hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#D9CFC4] dark:hover:text-[#D4A574]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                LinkedIn
              </a>

              <a
                href={`mailto:${PROFILE.email}`}
                aria-label="Send email to Udit Chouhan"
                className="inline-flex items-center gap-2 font-medium text-stone-700 transition-colors hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#D9CFC4] dark:hover:text-[#D4A574]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email
              </a>

              <a
                href={PROFILE.phoneHref}
                aria-label="Call Udit Chouhan"
                className="inline-flex items-center gap-2 font-medium text-stone-700 transition-colors hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#D9CFC4] dark:hover:text-[#D4A574]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call
              </a>
            </div>
          </div>

          {/* Right Column: Cleanly Framed Portrait */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="w-full max-w-[370px] overflow-hidden rounded-2xl border border-[#B07E49]/30 bg-white p-2 shadow-sm dark:border-[#D4A574]/25 dark:bg-[#1B1815]">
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
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
