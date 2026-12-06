import React, { useEffect, useRef, useState } from 'react';
import { EXPERIENCE_AND_EDUCATION } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function ExperienceSection() {
  const railRef = useRef<HTMLDivElement>(null);
  const [railVisible, setRailVisible] = useState(false);

  useEffect(() => {
    const el = railRef.current;
    if (!el) {
      return;
    }
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setRailVisible(true);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.92) {
      setRailVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRailVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="experience"
      className="overflow-x-clip pt-6 pb-20 lg:pt-8 lg:pb-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <RevealOnScroll variant="clip-reveal" className="max-w-xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl dark:text-[#F5F0EA]">
            Experience & Education
          </h2>
          <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-[#B8ADA2]">
            Hands-on internship work alongside my computer applications degree in Indore.
          </p>
        </RevealOnScroll>

        <div ref={railRef} className="relative mt-10 pl-6 sm:pl-8">
          {/* Animated vertical golden timeline rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 bottom-2 left-[5px] w-px bg-stone-200 dark:bg-white/[0.08]"
          >
            <div
              data-visible={railVisible ? 'true' : 'false'}
              className="timeline-rail-fill h-full w-full bg-gradient-to-b from-[#B07E49] via-[#D4A574]/70 to-transparent dark:from-[#D4A574] dark:via-[#D4A574]/55"
            />
          </div>

          <div className="divide-y divide-stone-200 border-y border-stone-200 dark:divide-white/[0.08] dark:border-white/[0.08]">
            {EXPERIENCE_AND_EDUCATION.map((entry, index) => (
              <RevealOnScroll
                key={entry.id}
                variant="slide-right"
                delayMs={index * 110}
              >
                <div className="group relative grid grid-cols-1 gap-3 py-7 transition-transform duration-300 ease-out hover:translate-x-1 md:grid-cols-12 md:gap-8">
                  {/* Milestone diamond marker on the timeline rail */}
                  <span
                    aria-hidden="true"
                    className="absolute top-9 -left-6 h-2.5 w-2.5 rotate-45 border border-[#B07E49] bg-[#FAF8F5] transition-all duration-300 group-hover:scale-125 group-hover:bg-[#D4A574] group-hover:shadow-[0_0_12px_rgba(212,165,116,0.75)] sm:-left-8 dark:border-[#D4A574] dark:bg-[#12100E] dark:group-hover:bg-[#D4A574]"
                  />

                  <div className="md:col-span-3">
                    <p className="font-mono text-sm font-medium text-[#9A6B3B] tabular-nums dark:text-[#D4A574]">
                      {entry.period}
                    </p>
                    {entry.badge ? (
                      <p className="mt-1 text-xs text-stone-500 dark:text-[#A99D91]">
                        {entry.badge}
                      </p>
                    ) : null}
                  </div>

                  <div className="md:col-span-9">
                    <h3 className="font-display text-xl font-semibold tracking-tight text-[#1C1917] transition-colors duration-200 group-hover:text-[#9A6B3B] dark:text-[#F5F0EA] dark:group-hover:text-[#E5BC90]">
                      {entry.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-stone-600 dark:text-[#D9CFC4]">
                      {entry.organization}
                    </p>
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-[#B8ADA2]">
                      {entry.description}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
