import React, { useEffect } from 'react';
import { Code2, ExternalLink, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { SafeImage } from './SafeImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF8F5] shadow-2xl dark:border-white/[0.1] dark:bg-[#1A1714]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 px-6 py-5 dark:border-white/[0.08]">
          <div>
            <p className="flex items-center gap-2 text-xs text-stone-500 dark:text-[#A99D91]">
              <span className="font-medium text-[#9A6B3B] dark:text-[#D4A574]">
                {project.tag}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
            </p>
            <h3
              id="project-modal-title"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#1C1917] dark:text-[#F5F0EA]"
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:bg-[#12100E] dark:text-[#C5BBB0] dark:hover:bg-[#24201C] dark:hover:text-[#F5F0EA] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div data-lenis-prevent className="overflow-y-auto px-6 py-6">
          <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-stone-200 bg-stone-100 dark:border-white/[0.08] dark:bg-[#12100E]">
            <SafeImage
              src={project.image}
              alt={`Full preview of ${project.title}`}
              fallbackTitle={project.title}
              className="h-full w-full"
              imgClassName={`h-full w-full ${project.imageCropClass}`}
            />
          </div>

          <div className="mt-6">
            <h4 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F5F0EA]">
              Why I Built It
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
              {project.whyItMatters}
            </p>
          </div>

          <div className="mt-6 border-t border-stone-200 pt-6 dark:border-white/[0.08]">
            <h4 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F5F0EA]">
              How It Works
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
              {project.howItWorks.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="font-mono text-[#9A6B3B] dark:text-[#D4A574]" aria-hidden="true">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-stone-200 pt-5 dark:border-white/[0.08]">
            <h4 className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F5F0EA]">
              Built With
            </h4>
            <p className="mt-1.5 font-mono text-xs text-stone-500 dark:text-[#A99D91]">
              {project.technologies.join(' · ')}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-white px-6 py-4 dark:border-white/[0.08] dark:bg-[#14110E]">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={project.liveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4A574] px-4 py-2 text-sm font-semibold text-[#14110E] transition-colors hover:bg-[#E0B483] whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Live Demo
            </a>

            <a
              href={project.codeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-stone-300 bg-transparent px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#B07E49] dark:border-white/[0.12] dark:text-[#F5F0EA] dark:hover:border-[#D4A574]/50 whitespace-nowrap"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              Source Code
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center rounded-lg px-3.5 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#1C1917] dark:text-[#B8ADA2] dark:hover:bg-white/[0.06] dark:hover:text-[#F5F0EA] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
