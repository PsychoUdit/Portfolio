import React from 'react';
import { SKILL_GROUPS } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';
import { TechLogoList } from './TechLogo';

export function SkillsSection() {
  return (
    <section id="skills" className="pt-6 pb-20 lg:pt-8 lg:pb-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealOnScroll variant="clip-reveal" className="max-w-xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl dark:text-[#F5F0EA]">
            Skills & Tools
          </h2>
          <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-[#B8ADA2]">
            The stack I work with day to day across frontend interfaces, backend APIs, and databases.
          </p>
        </RevealOnScroll>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SKILL_GROUPS.map((group, index) => (
            <RevealOnScroll
              key={group.id}
              variant="zoom-spring"
              delayMs={index * 110}
              className="h-full"
            >
              <div className="h-full rounded-2xl border border-stone-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#B07E49]/40 hover:shadow-[0_16px_38px_-24px_rgba(28,25,23,0.22)] dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/35 dark:hover:shadow-[0_20px_44px_-24px_rgba(0,0,0,0.68)]">
                <h3 className="font-display text-lg font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F0EA]">
                  {group.title}
                </h3>
                <p className="mt-1 text-xs text-stone-500 dark:text-[#A99D91]">
                  {group.subtitle}
                </p>

                <div className="mt-5 border-t border-stone-200 pt-5 dark:border-white/[0.08]">
                  <TechLogoList
                    items={group.items}
                    size="lg"
                    layout="grid"
                    staggerEntrance
                    staggerBaseDelayMs={140 + index * 90}
                    ariaLabel={`${group.title} technologies`}
                  />
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
