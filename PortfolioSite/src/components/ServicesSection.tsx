import React from 'react';
import { SERVICES } from '../data/portfolioData';

export function ServicesSection() {
  return (
    <section
      id="services"
      className="border-t border-stone-200 py-20 lg:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl dark:text-[#F5F0EA]">
            What I Can Build For You
          </h2>
          <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-[#B8ADA2]">
            Straightforward websites and practical web apps built to solve real problems for your customers and team.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SERVICES.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#B07E49]/40 dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/35"
            >
              <div>
                <span className="font-mono text-xs font-medium text-[#9A6B3B] tabular-nums dark:text-[#D4A574]">
                  {service.index}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F0EA]">
                  {service.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
                  {service.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
