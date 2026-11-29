import React from 'react';
import { EXPERIENCE_AND_EDUCATION } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function ExperienceSection() {
  return (
    <section id="experience" className="pt-6 pb-20 lg:pt-8 lg:pb-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealOnScroll className="max-w-xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl dark:text-[#F5F0EA]">
            Experience & Education
          </h2>
          <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-[#B8ADA2]">
            Hands-on internship work alongside my computer applications degree in Indore.
          </p>
        </RevealOnScroll>

        <div className="mt-10 divide-y divide-stone-200 border-y border-stone-200 dark:divide-white/[0.08] dark:border-white/[0.08]">
          {EXPERIENCE_AND_EDUCATION.map((entry, index) => (
            <RevealOnScroll key={entry.id} delayMs={index * 65}>
              <div className="grid grid-cols-1 gap-3 py-7 md:grid-cols-12 md:gap-8">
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
                  <h3 className="font-display text-xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F0EA]">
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
    </section>
  );
}
