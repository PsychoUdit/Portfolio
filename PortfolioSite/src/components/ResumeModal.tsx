import React, { useEffect, useMemo } from 'react';
import { Code2, Download, ExternalLink, Printer, X } from 'lucide-react';
import {
  EXPERIENCE_AND_EDUCATION,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS
} from '../data/portfolioData';
import { getFeaturedProjects } from '../utils/portfolioLogic';
import { buildResumePdfBytes } from '../utils/resumePdf';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  const featuredProjects = useMemo(() => getFeaturedProjects(PROJECTS, 3), []);

  useEffect(() => {
    if (!open) {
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
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleDownloadResume = () => {
    const pdfBytes = buildResumePdfBytes({
      name: PROFILE.name,
      subtitle: PROFILE.subtitle,
      location: PROFILE.location,
      email: PROFILE.email,
      phoneDisplay: PROFILE.phoneDisplay,
      githubUrl: PROFILE.githubUrl,
      linkedinUrl: PROFILE.linkedinUrl,
      summary: PROFILE.resumeSummary,
      featuredProjects,
      skills: SKILL_GROUPS,
      experience: EXPERIENCE_AND_EDUCATION
    });

    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Udit_Chouhan_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF8F5] shadow-2xl dark:border-white/[0.1] dark:bg-[#1A1714]">
        {/* Modal Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-6 py-4 dark:border-white/[0.08]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#9A6B3B] dark:text-[#D4A574]">
              Resume
            </p>
            <h2
              id="resume-modal-title"
              className="font-display text-lg font-bold tracking-tight text-[#1C1917] dark:text-[#F5F0EA]"
            >
              {PROFILE.name} — CV
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadResume}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D4A574] px-3.5 py-2 text-xs font-semibold text-[#14110E] transition-colors hover:bg-[#E0B483] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download PDF
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.12] dark:bg-[#12100E] dark:text-[#F5F0EA] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] whitespace-nowrap cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:bg-[#12100E] dark:text-[#C5BBB0] dark:hover:bg-[#24201C] dark:hover:text-[#F5F0EA] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ATS-Clean Printable Resume Sheet */}
        <div
          id="printable-resume"
          data-lenis-prevent
          className="overflow-y-auto bg-white px-6 py-7 text-[#1C1917] sm:px-9 sm:py-8 dark:bg-[#161310] dark:text-[#F5F0EA]"
        >
          {/* Header */}
          <div className="border-b border-stone-200 pb-5 dark:border-white/[0.1]">
            <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {PROFILE.name}
            </h3>
            <p className="mt-1 font-display text-base font-medium text-[#9A6B3B] dark:text-[#D4A574]">
              {PROFILE.subtitle}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-stone-600 dark:text-[#C5BBB0]">
              <span>{PROFILE.location}</span>
              <span aria-hidden="true">·</span>
              <a
                href={`mailto:${PROFILE.email}`}
                className="underline decoration-stone-300 underline-offset-4 transition-colors hover:text-[#9A6B3B] dark:decoration-white/20 dark:hover:text-[#D4A574]"
              >
                {PROFILE.email}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={PROFILE.phoneHref}
                className="font-mono tabular-nums underline decoration-stone-300 underline-offset-4 transition-colors hover:text-[#9A6B3B] dark:decoration-white/20 dark:hover:text-[#D4A574]"
              >
                {PROFILE.phoneDisplay}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-stone-300 underline-offset-4 transition-colors hover:text-[#9A6B3B] dark:decoration-white/20 dark:hover:text-[#D4A574]"
              >
                {PROFILE.githubHandle}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-stone-300 underline-offset-4 transition-colors hover:text-[#9A6B3B] dark:decoration-white/20 dark:hover:text-[#D4A574]"
              >
                LinkedIn
              </a>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-6">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6B3B] dark:text-[#D4A574]">
              Profile Summary
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-stone-700 dark:text-[#D9CFC4]">
              {PROFILE.resumeSummary}
            </p>
          </div>

          {/* Skills */}
          <div className="mt-6 border-t border-stone-200 pt-5 dark:border-white/[0.08]">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6B3B] dark:text-[#D4A574]">
              Technical Skills
            </h4>
            <div className="mt-3 space-y-2 text-sm">
              {SKILL_GROUPS.map((group) => (
                <p key={group.id} className="leading-relaxed text-stone-700 dark:text-[#D9CFC4]">
                  <span className="font-semibold text-[#1C1917] dark:text-[#F5F0EA]">
                    {group.title}:
                  </span>{' '}
                  {group.items.join(', ')}
                </p>
              ))}
            </div>
          </div>

          {/* Top 3 Featured Real-World Projects */}
          <div className="mt-6 border-t border-stone-200 pt-5 dark:border-white/[0.08]">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6B3B] dark:text-[#D4A574]">
              Featured Projects
            </h4>
            <div className="mt-3.5 space-y-5">
              {featuredProjects.map((project) => (
                <div key={project.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h5 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F5F0EA]">
                      {project.title}
                    </h5>
                    <span className="font-mono text-xs tabular-nums text-stone-500 dark:text-[#A99D91]">
                      {project.year}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-mono text-stone-500 dark:text-[#A99D91]">
                      {project.technologies.join(' · ')}
                    </span>
                    <span className="text-stone-300 dark:text-white/20" aria-hidden="true">
                      |
                    </span>
                    <a
                      href={project.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#9A6B3B] hover:underline dark:text-[#D4A574]"
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      Live Demo
                    </a>
                    <a
                      href={project.codeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-stone-600 hover:underline dark:text-[#C5BBB0]"
                    >
                      <Code2 className="h-3 w-3" aria-hidden="true" />
                      GitHub
                    </a>
                  </div>

                  <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
                    {project.howItWorks.slice(0, 2).map((point) => (
                      <li key={point} className="flex gap-2">
                        <span className="font-mono text-[#9A6B3B] dark:text-[#D4A574]" aria-hidden="true">
                          —
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Experience & Education */}
          <div className="mt-6 border-t border-stone-200 pt-5 dark:border-white/[0.08]">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6B3B] dark:text-[#D4A574]">
              Experience & Education
            </h4>
            <div className="mt-3.5 space-y-4">
              {EXPERIENCE_AND_EDUCATION.map((entry) => (
                <div key={entry.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h5 className="font-display text-sm font-semibold text-[#1C1917] sm:text-base dark:text-[#F5F0EA]">
                      {entry.title}{' '}
                      <span className="font-normal text-stone-500 dark:text-[#A99D91]">
                        — {entry.organization}
                      </span>
                    </h5>
                    <span className="font-mono text-xs tabular-nums text-stone-500 dark:text-[#A99D91]">
                      {entry.period}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
                    {entry.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
