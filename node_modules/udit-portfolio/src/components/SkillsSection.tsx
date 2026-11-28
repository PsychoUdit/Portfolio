import React from 'react';
import { SKILL_GROUPS } from '../data/portfolioData';

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="border-t border-stone-200 py-20 lg:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl dark:text-[#F5F0EA]">
            Skills & Tools
          </h2>
          <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-[#B8ADA2]">
            The stack I work with day to day across frontend interfaces, backend APIs, and databases.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.id}
              className="rounded-2xl border border-stone-200 bg-white p-7 dark:border-white/[0.08] dark:bg-[#1A1714]"
            >
              <h3 className="font-display text-lg font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F0EA]">
                {group.title}
              </h3>

              <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-stone-200 pt-5 dark:border-white/[0.08]">
                {group.items.map((skill) => (
                  <li
                    key={skill}
                    className="flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-[#D9CFC4]"
                  >
                    <span
                      className="h-1 w-1 shrink-0 rounded-full bg-[#B07E49] dark:bg-[#D4A574]"
                      aria-hidden="true"
                    />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
