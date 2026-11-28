import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Code2, ExternalLink } from 'lucide-react';
import {
  MORE_GITHUB_REPOS,
  PROFILE,
  PROJECT_FILTERS,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem
} from '../data/portfolioData';
import { filterProjectsByCategory } from '../utils/portfolioLogic';
import { SafeImage } from './SafeImage';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');

  const visibleProjects = useMemo(
    () => filterProjectsByCategory(PROJECTS, activeCategory),
    [activeCategory]
  );

  return (
    <section
      id="projects"
      className="border-t border-stone-200 py-20 lg:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl dark:text-[#F5F0EA]">
              Selected Work
            </h2>
            <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-[#B8ADA2]">
              Live web apps, admin dashboards, and websites built for clinics, restaurants, travel agencies, and local businesses. Click any card to read how it works.
            </p>
          </div>

          {/* Interactive Category Filter */}
          <div
            role="group"
            aria-label="Filter projects by type"
            className="mx-auto grid w-full max-w-md grid-cols-2 items-center gap-1 rounded-lg border border-stone-200 bg-white p-1 sm:inline-flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center md:mx-0 md:self-end dark:border-white/[0.08] dark:bg-[#1B1815]"
          >
            {PROJECT_FILTERS.map((filter) => {
              const isActive = activeCategory === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(filter.id)}
                  className={`inline-flex min-h-[38px] items-center justify-center rounded-md px-3 py-1.5 text-center text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#D4A574] text-[#14110E] font-semibold'
                      : 'text-stone-600 hover:text-[#1C1917] dark:text-[#B8ADA2] dark:hover:text-[#F5F0EA]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 Featured Live Project Cards */}
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#B07E49]/40 dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/35"
            >
              {/* Clickable Preview Image */}
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                aria-label={`View details for ${project.title}`}
                className="relative aspect-[16/10] w-full overflow-hidden border-b border-stone-200 bg-stone-100 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D4A574] dark:border-white/[0.08] dark:bg-[#12100E] cursor-pointer"
              >
                <SafeImage
                  src={project.image}
                  alt={`Preview of ${project.title}`}
                  fallbackTitle={project.title}
                  fallbackSubtitle={project.tag}
                  className="h-full w-full"
                  imgClassName={`h-full w-full transition-transform duration-300 group-hover:scale-[1.04] ${project.imageCropClass}`}
                />
              </button>

              {/* Card Content */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-[#A99D91]">
                    <span className="font-medium text-[#9A6B3B] dark:text-[#D4A574]">
                      {project.tag}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{project.year}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F0EA]">
                    {project.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
                    {project.description}
                  </p>

                  {/* Clean Unboxed Tech Stack */}
                  <p className="mt-4 font-mono text-xs text-stone-500 dark:text-[#A99D91]">
                    {project.technologies.join(' · ')}
                  </p>
                </div>

                {/* Action Row */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4 dark:border-white/[0.08]">
                  <div className="flex items-center gap-4">
                    <a
                      href={project.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-semibold text-[#9A6B3B] transition-colors hover:text-[#7E542B] dark:text-[#D4A574] dark:hover:text-[#E5BC90] whitespace-nowrap"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Live Demo
                    </a>

                    <a
                      href={project.codeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-[#1C1917] dark:text-[#B8ADA2] dark:hover:text-[#F5F0EA] whitespace-nowrap"
                    >
                      <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Source Code
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    aria-label={`Read project story for ${project.title}`}
                    className="inline-flex min-h-[38px] items-center gap-1 text-xs font-medium text-stone-500 transition-colors hover:text-[#1C1917] dark:text-[#A99D91] dark:hover:text-[#F5F0EA] whitespace-nowrap cursor-pointer"
                  >
                    Details
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Also on GitHub: Open-Source & Full-Stack Codebases */}
        <div className="mt-14 border-t border-stone-200 pt-10 dark:border-white/[0.08]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h3 className="font-display text-lg font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F0EA]">
                More Code on GitHub
              </h3>
              <p className="mt-1 text-sm text-stone-600 dark:text-[#B8ADA2]">
                Full-stack college and internship repositories available to inspect directly.
              </p>
            </div>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A6B3B] transition-colors hover:text-[#7E542B] dark:text-[#D4A574] dark:hover:text-[#E5BC90] whitespace-nowrap"
            >
              View all repositories
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {MORE_GITHUB_REPOS.map((repo) => (
              <a
                key={repo.id}
                href={repo.codeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 transition-colors duration-150 hover:border-[#B07E49]/40 dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/35"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-display text-base font-semibold text-[#1C1917] transition-colors group-hover:text-[#9A6B3B] dark:text-[#F5F0EA] dark:group-hover:text-[#D4A574]">
                      {repo.name}
                    </h4>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-stone-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#9A6B3B] dark:text-[#A99D91] dark:group-hover:text-[#D4A574]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
                    {repo.description}
                  </p>
                </div>
                <p className="mt-4 font-mono text-xs text-stone-500 dark:text-[#A99D91]">
                  {repo.stack.join(' · ')}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
