import React, { useEffect, useState } from 'react';
import { FileText, Menu, Moon, Sun, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface NavbarProps {
  theme: 'dark' | 'light';
  activeSection: string;
  progressBarRef: React.RefObject<HTMLDivElement>;
  onToggleTheme: () => void;
  onContactClick: () => void;
  onOpenResume: () => void;
}

const NAV_LINKS = [
  { label: 'Work', href: '#projects', matches: ['projects'] },
  { label: 'Skills', href: '#skills', matches: ['services', 'skills', 'experience'] },
  { label: 'About', href: '#about', matches: ['about'] },
  { label: 'Contact', href: '#contact', matches: ['contact'] }
];

export function Navbar({
  theme,
  activeSection,
  progressBarRef,
  onToggleTheme,
  onContactClick,
  onOpenResume
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleGetInTouch = () => {
    setMobileOpen(false);
    onContactClick();
  };

  const handleResumeClick = () => {
    setMobileOpen(false);
    onOpenResume();
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-stone-200/90 bg-[#FAF8F5]/92 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#12100E]/92'
          : 'border-stone-200/60 bg-[#FAF8F5]/80 backdrop-blur-sm dark:border-white/[0.06] dark:bg-[#12100E]/80'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
        {/* Left: UC wordmark */}
        <a
          href="#home"
          aria-label="Udit Chouhan Home"
          className="font-display text-xl font-bold tracking-tight text-[#1C1917] transition-colors hover:text-[#B07E49] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#F5F0EA] dark:hover:text-[#D4A574] whitespace-nowrap shrink-0"
        >
          {PROFILE.monogram}
        </a>

        {/* Center/Right Navigation + Controls */}
        <div className="flex items-center gap-5 lg:gap-7">
          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = link.matches.includes(activeSection);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative py-1 text-sm font-medium transition-colors duration-150 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#B07E49] after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:after:bg-[#D4A574] whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#9A6B3B] after:w-full dark:text-[#D4A574]'
                      : 'text-stone-600 after:w-0 hover:text-[#1C1917] hover:after:w-full dark:text-[#B8ADA2] dark:hover:text-[#F5F0EA]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleResumeClick}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 transition-colors duration-150 hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] md:inline-flex dark:border-white/[0.1] dark:bg-[#1B1815] dark:text-[#D9CFC4] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Resume
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 transition-colors duration-150 hover:border-stone-300 hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:bg-[#1B1815] dark:text-[#D9CFC4] dark:hover:border-[#D4A574]/40 dark:hover:text-[#F5F0EA] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleGetInTouch}
              className="hidden min-h-[40px] items-center rounded-lg bg-[#D4A574] px-4 py-2 text-sm font-semibold text-[#14110E] transition-colors duration-150 hover:bg-[#E0B483] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] md:inline-flex whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get in Touch
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] md:hidden dark:border-white/[0.1] dark:bg-[#1B1815] dark:text-[#F5F0EA] dark:hover:bg-[#24201C] cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Page Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] overflow-hidden"
      >
        <div
          ref={progressBarRef}
          data-testid="page-scroll-progress"
          className="h-full w-full origin-left bg-[#B07E49] will-change-transform dark:bg-[#D4A574]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="border-t border-stone-200 bg-[#FAF8F5] px-6 py-4 md:hidden dark:border-white/[0.08] dark:bg-[#161310]"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = link.matches.includes(activeSection);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-2 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#D4A574]/12 text-[#9A6B3B] dark:text-[#D4A574]'
                      : 'text-stone-700 hover:bg-stone-200/60 hover:text-[#1C1917] dark:text-[#D9CFC4] dark:hover:bg-white/[0.05] dark:hover:text-[#F5F0EA]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleResumeClick}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#B07E49] dark:border-white/[0.12] dark:bg-[#1B1815] dark:text-[#F5F0EA] cursor-pointer"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Resume
              </button>
              <button
                type="button"
                onClick={handleGetInTouch}
                className="flex min-h-[44px] items-center justify-center rounded-lg bg-[#D4A574] px-4 py-2.5 text-sm font-semibold text-[#14110E] transition-colors hover:bg-[#E0B483] cursor-pointer"
              >
                Get in Touch
              </button>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
