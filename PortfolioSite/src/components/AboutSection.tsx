import React from 'react';
import { PROFILE } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function AboutSection() {
  return (
    <section
      id="about"
      className="overflow-x-clip pt-6 pb-20 lg:pt-8 lg:pb-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <RevealOnScroll variant="clip-reveal" className="lg:col-span-4">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl dark:text-[#F5F0EA]">
              A Little More About Me
            </h2>
          </RevealOnScroll>

          <RevealOnScroll variant="slide-left" delayMs={100} className="lg:col-span-8">
            <p className="max-w-2xl text-base leading-relaxed text-stone-700 sm:text-lg dark:text-[#D9CFC4]">
              {PROFILE.aboutBio}
            </p>

            <div className="mt-8 border-t border-stone-200 pt-6 dark:border-white/[0.08]">
              <p className="text-xs font-medium text-stone-500 dark:text-[#A99D91]">
                Outside of coding
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm font-medium text-[#1C1917] dark:text-[#F5F0EA]">
                {PROFILE.hobbies.map((hobby, index) => (
                  <React.Fragment key={hobby}>
                    <span
                      style={
                        {
                          '--hobby-delay': `${220 + index * 75}ms`
                        } as React.CSSProperties
                      }
                      className="about-hobby-pop relative inline-block cursor-default transition-transform duration-200 after:absolute after:right-0 after:-bottom-0.5 after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#B07E49] after:transition-transform after:duration-200 hover:-translate-y-0.5 hover:text-[#9A6B3B] hover:after:scale-x-100 dark:after:bg-[#D4A574] dark:hover:text-[#D4A574]"
                    >
                      {hobby}
                    </span>
                    {index < PROFILE.hobbies.length - 1 ? (
                      <span className="text-stone-400 dark:text-[#6E6359]" aria-hidden="true">
                        ·
                      </span>
                    ) : null}
                  </React.Fragment>
                ))}
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
