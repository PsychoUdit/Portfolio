import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import { SkillsSection } from './components/SkillsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection, type PreselectedInquiry } from './components/ContactSection';
import { ProjectModal } from './components/ProjectModal';
import { ResumeModal } from './components/ResumeModal';
import { SectionBreak } from './components/SectionBreak';
import { PROJECTS, type ProjectItem, type ServiceOffering } from './data/portfolioData';
import {
  computePageScrollProgress,
  resolveActiveSectionId
} from './utils/portfolioLogic';

const THEME_STORAGE_KEY = 'udit-portfolio-theme';
const STICKY_HEADER_OFFSET = 64;
const SECTION_IDS = [
  'home',
  'projects',
  'services',
  'skills',
  'experience',
  'about',
  'contact'
] as const;

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [preselectedInquiry, setPreselectedInquiry] = useState<PreselectedInquiry | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const updateScrollIndicators = useCallback(() => {
    const docEl = document.documentElement;
    const progress = computePageScrollProgress(
      window.scrollY,
      docEl.scrollHeight,
      window.innerHeight
    );
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${progress})`;
    }

    const sectionOffsets: Array<{ id: string; top: number }> = [];
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) {
        sectionOffsets.push({ id, top: el.getBoundingClientRect().top });
      }
    }

    if (sectionOffsets.length > 0) {
      const activationLine = Math.min(window.innerHeight * 0.32, 260);
      const nextActive = resolveActiveSectionId(sectionOffsets, activationLine);
      setActiveSection((prev) => (prev === nextActive ? prev : nextActive));
    }
  }, []);

  const scrollToTarget = useCallback(
    (
      target: HTMLElement | number,
      duration = 1.15,
      options?: { immediate?: boolean }
    ) => {
      const immediate = Boolean(options?.immediate);
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (lenisRef.current && (!reducedMotion || immediate)) {
        if (typeof target === 'number') {
          lenisRef.current.scrollTo(target, {
            duration: immediate ? 0 : duration,
            immediate,
            force: immediate
          });
        } else {
          lenisRef.current.scrollTo(target, {
            offset: -STICKY_HEADER_OFFSET,
            duration: immediate ? 0 : duration,
            immediate,
            force: immediate
          });
        }
        return;
      }

      if (typeof target === 'number') {
        window.scrollTo({
          top: target,
          behavior:
            immediate || reducedMotion
              ? ('instant' as ScrollBehavior)
              : 'smooth'
        });
      } else {
        const top = Math.max(
          0,
          target.getBoundingClientRect().top +
            window.scrollY -
            STICKY_HEADER_OFFSET
        );
        window.scrollTo({
          top,
          behavior:
            immediate || reducedMotion
              ? ('instant' as ScrollBehavior)
              : 'smooth'
        });
      }
    },
    []
  );

  // Whole-page Lenis smooth scroll + anchor link interception + scroll indicators
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId: number | null = null;
    let lenis: Lenis | null = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.2
      });
      lenisRef.current = lenis;

      lenis.on('scroll', updateScrollIndicators);

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const handleNativeScroll = () => {
      updateScrollIndicators();
    };

    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) {
        return;
      }
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') {
        return;
      }
      const destId = hash.slice(1);
      const destEl = document.getElementById(destId);
      if (!destEl) {
        return;
      }
      event.preventDefault();
      if (destId === 'home') {
        scrollToTarget(0, 1.05);
      } else {
        scrollToTarget(destEl, 1.15);
      }
    };

    updateScrollIndicators();
    window.addEventListener('scroll', handleNativeScroll, { passive: true });
    window.addEventListener('resize', updateScrollIndicators, { passive: true });
    document.addEventListener('click', handleAnchorClick);

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleNativeScroll);
      window.removeEventListener('resize', updateScrollIndicators);
      document.removeEventListener('click', handleAnchorClick);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [updateScrollIndicators, scrollToTarget]);

  // Pause Lenis background scroll while any modal is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) {
      return;
    }
    if (selectedProject || resumeOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [selectedProject, resumeOpen]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const scrollToContact = useCallback(() => {
    const target = document.getElementById('contact');
    if (target) {
      scrollToTarget(target, 1.2);
    }
  }, [scrollToTarget]);

  const handleInquireService = useCallback(
    (service: ServiceOffering) => {
      setPreselectedInquiry({
        topic: service.contactTopic,
        serviceTitle: service.title,
        nonce: Date.now()
      });
      scrollToContact();
    },
    [scrollToContact]
  );

  const handleOpenResume = useCallback(() => {
    setResumeOpen(true);
  }, []);

  const handleScrollToY = useCallback(
    (y: number, options?: { immediate?: boolean }) => {
      scrollToTarget(y, 0.72, options);
    },
    [scrollToTarget]
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] transition-colors duration-200 dark:bg-[#12100E] dark:text-[#F5F0EA]">
      <Navbar
        theme={theme}
        activeSection={activeSection}
        progressBarRef={progressBarRef}
        onToggleTheme={toggleTheme}
        onContactClick={scrollToContact}
        onOpenResume={handleOpenResume}
      />

      <main>
        <Hero onOpenResume={handleOpenResume} />

        <SectionBreak index="01" label="Selected Work" />
        <ProjectsSection
          onSelectProject={setSelectedProject}
          onSmoothScrollToY={handleScrollToY}
        />

        <SectionBreak index="02" label="What I Do" />
        <ServicesSection onInquireService={handleInquireService} />

        <SectionBreak index="03" label="Stack" />
        <SkillsSection />

        <SectionBreak index="04" label="Background" />
        <ExperienceSection />

        <SectionBreak index="05" label="About" />
        <AboutSection />

        <SectionBreak index="06" label="Contact" />
        <ContactSection
          onOpenResume={handleOpenResume}
          preselectedInquiry={preselectedInquiry}
        />
      </main>

      <ProjectModal
        projects={PROJECTS}
        project={selectedProject}
        onSelectProject={setSelectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
      />
    </div>
  );
}

export default App;
