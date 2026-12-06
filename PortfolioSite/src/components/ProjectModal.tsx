import React, { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Code2, ExternalLink, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { getAdjacentProjectIndex } from '../utils/portfolioLogic';
import { SafeImage } from './SafeImage';
import { TechLogoList } from './TechLogo';

interface ProjectModalProps {
  projects: ReadonlyArray<ProjectItem>;
  project: ProjectItem | null;
  onSelectProject: (project: ProjectItem) => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProjectModal({
  projects,
  project,
  onSelectProject,
  onClose
}: ProjectModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const isOpen = Boolean(project);
  const currentIndex = project
    ? projects.findIndex((item) => item.id === project.id)
    : -1;
  const hasMultiple = projects.length > 1 && currentIndex >= 0;

  const navigateProject = useCallback(
    (delta: -1 | 1) => {
      if (!hasMultiple) {
        return;
      }
      const nextIdx = getAdjacentProjectIndex(currentIndex, projects.length, delta);
      if (nextIdx >= 0 && projects[nextIdx]) {
        onSelectProject(projects[nextIdx]);
      }
    },
    [hasMultiple, currentIndex, projects, onSelectProject]
  );

  // Capture & restore focus cleanly across modal open/close lifecycle
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      previouslyFocusedRef.current?.focus?.();
      previouslyFocusedRef.current = null;
    };
  }, [isOpen]);

  // Keyboard navigation (Escape, ArrowLeft/ArrowRight) + focus trap
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'ArrowLeft' && hasMultiple) {
        event.preventDefault();
        navigateProject(-1);
        return;
      }

      if (event.key === 'ArrowRight' && hasMultiple) {
        event.preventDefault();
        navigateProject(1);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, hasMultiple, navigateProject, onClose]);

  // Reset scroll position to top when switching projects inside the modal
  useEffect(() => {
    if (project && bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [project?.id]);

  if (!project) {
    return null;
  }

  const prevProject = hasMultiple
    ? projects[getAdjacentProjectIndex(currentIndex, projects.length, -1)]
    : null;
  const nextProject = hasMultiple
    ? projects[getAdjacentProjectIndex(currentIndex, projects.length, 1)]
    : null;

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
      <div
        ref={dialogRef}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF8F5] shadow-2xl dark:border-white/[0.1] dark:bg-[#1A1714]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 px-6 py-5 dark:border-white/[0.08]">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-[#A99D91]">
              {currentIndex >= 0 ? (
                <>
                  <span className="font-mono tabular-nums text-stone-500 dark:text-[#A99D91]">
                    {String(currentIndex + 1).padStart(2, '0')} /{' '}
                    {String(projects.length).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              ) : null}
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

          <div className="flex shrink-0 items-center gap-1.5">
            {hasMultiple ? (
              <>
                <button
                  type="button"
                  onClick={() => navigateProject(-1)}
                  aria-label={`Previous project: ${prevProject?.title ?? ''}`}
                  title={prevProject ? `Previous: ${prevProject.title} (←)` : 'Previous project'}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition-colors hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:bg-[#12100E] dark:text-[#C5BBB0] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateProject(1)}
                  aria-label={`Next project: ${nextProject?.title ?? ''}`}
                  title={nextProject ? `Next: ${nextProject.title} (→)` : 'Next project'}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition-colors hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:bg-[#12100E] dark:text-[#C5BBB0] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            ) : null}

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:bg-[#12100E] dark:text-[#C5BBB0] dark:hover:bg-[#24201C] dark:hover:text-[#F5F0EA] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div ref={bodyRef} data-lenis-prevent className="overflow-y-auto px-6 py-6">
          <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-stone-200 bg-stone-100 dark:border-white/[0.08] dark:bg-[#12100E]">
            <SafeImage
              key={project.id}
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

          {/* Architecture & Technical Challenge */}
          <div className="mt-6 border-t border-stone-200 pt-6 dark:border-white/[0.08]">
            <h4 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F5F0EA]">
              Architecture &amp; Technical Challenge
            </h4>
            <div className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-8">
              <div>
                <p className="font-mono text-xs font-medium text-[#9A6B3B] dark:text-[#D4A574]">
                  Challenge
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
                  {project.architecture.challenge}
                </p>
              </div>
              <div>
                <p className="font-mono text-xs font-medium text-[#9A6B3B] dark:text-[#D4A574]">
                  Approach
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
                  {project.architecture.solution}
                </p>
              </div>
            </div>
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

          {/* Quick Demo Walkthrough */}
          <div className="mt-6 border-t border-stone-200 pt-6 dark:border-white/[0.08]">
            <h4 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F5F0EA]">
              Try in the Live Demo
            </h4>
            <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
              {project.demoSteps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="font-mono text-xs font-medium text-[#9A6B3B] tabular-nums pt-0.5 dark:text-[#D4A574]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 border-t border-stone-200 pt-5 dark:border-white/[0.08]">
            <h4 className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F5F0EA]">
              Built With
            </h4>
            <div className="mt-2.5">
              <TechLogoList
                items={project.technologies}
                size="md"
                layout="row"
                ariaLabel={`${project.title} tech stack`}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-white px-6 py-4 dark:border-white/[0.08] dark:bg-[#14110E]">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={project.liveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4A574] px-4 py-2 text-sm font-semibold text-[#14110E] transition-colors hover:bg-[#E0B483] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Live Demo
            </a>

            <a
              href={project.codeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-stone-300 bg-transparent px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#B07E49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.12] dark:text-[#F5F0EA] dark:hover:border-[#D4A574]/50 whitespace-nowrap"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              Source Code
            </a>
          </div>

          <div className="flex items-center gap-2">
            {hasMultiple ? (
              <div className="hidden items-center gap-1.5 sm:flex">
                <button
                  type="button"
                  onClick={() => navigateProject(-1)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:text-[#B8ADA2] dark:hover:bg-white/[0.06] dark:hover:text-[#F5F0EA] whitespace-nowrap cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => navigateProject(1)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:text-[#B8ADA2] dark:hover:bg-white/[0.06] dark:hover:text-[#F5F0EA] whitespace-nowrap cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] items-center rounded-lg px-3.5 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:text-[#B8ADA2] dark:hover:bg-white/[0.06] dark:hover:text-[#F5F0EA] whitespace-nowrap cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
