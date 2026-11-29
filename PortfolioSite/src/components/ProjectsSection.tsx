import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Code2, ExternalLink } from 'lucide-react';
import {
  MORE_GITHUB_REPOS,
  PROFILE,
  PROJECT_FILTERS,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem
} from '../data/portfolioData';
import {
  clamp,
  computeCardMotion,
  computeCategorySwitchScrollTarget,
  computeEasedHorizontalProgress,
  computeStickyHorizontalScroll,
  computeTrackFocusX,
  computeWindowScrollForHorizontalTrack,
  filterProjectsByCategory
} from '../utils/portfolioLogic';
import { SafeImage } from './SafeImage';
import { RevealOnScroll } from './RevealOnScroll';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
  onSmoothScrollToY?: (y: number, options?: { immediate?: boolean }) => void;
}

const STICKY_TOP_OFFSET = 64; // Matches h-16 (64px) sticky Navbar
const PIN_EDGE_DWELL = 0.07; // Cushioned breathing scroll-break on entry and exit
const TAB_EXIT_MS = 125; // Brief crossfade-out before swapping cards

export function ProjectsSection({
  onSelectProject,
  onSmoothScrollToY
}: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [displayedCategory, setDisplayedCategory] = useState<ProjectCategory>('all');
  const [isSwitchingCategory, setIsSwitchingCategory] = useState(false);
  const [transitionCycle, setTransitionCycle] = useState(0);

  const [tabIndicator, setTabIndicator] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
    animate: false
  });

  const [scrollMetrics, setScrollMetrics] = useState({
    stickyHeight: 0,
    pinDistance: 0,
    maxHorizontalScroll: 0,
    stickyTop: STICKY_TOP_OFFSET
  });
  const [activeIndex, setActiveIndex] = useState(1);

  const outerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const filterGroupRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hasMeasuredTabRef = useRef(false);
  const switchTimerRef = useRef<number | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const imageParallaxRefs = useRef<(HTMLDivElement | null)[]>([]);

  const syncSourceRef = useRef<'window' | 'track' | null>(null);
  const expectedTrackScrollLeftRef = useRef(0);
  const expectedWindowScrollYRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false
  });

  const visibleProjects = useMemo(
    () => filterProjectsByCategory(PROJECTS, displayedCategory),
    [displayedCategory]
  );

  // Measure active filter button to drive smooth 2D gliding indicator (row on desktop, 2x2 grid on mobile)
  const measureActiveTab = useCallback((shouldAnimate: boolean) => {
    const activeBtn = tabButtonRefs.current[activeCategory];
    if (!activeBtn) {
      return;
    }
    setTabIndicator((prev) => {
      const nextLeft = activeBtn.offsetLeft;
      const nextTop = activeBtn.offsetTop;
      const nextWidth = activeBtn.offsetWidth;
      const nextHeight = activeBtn.offsetHeight;
      const animate = shouldAnimate && hasMeasuredTabRef.current;
      hasMeasuredTabRef.current = true;
      if (
        prev.ready &&
        prev.left === nextLeft &&
        prev.top === nextTop &&
        prev.width === nextWidth &&
        prev.height === nextHeight &&
        prev.animate === animate
      ) {
        return prev;
      }
      return {
        left: nextLeft,
        top: nextTop,
        width: nextWidth,
        height: nextHeight,
        ready: true,
        animate
      };
    });
  }, [activeCategory]);

  useLayoutEffect(() => {
    measureActiveTab(true);
  }, [measureActiveTab]);

  useEffect(() => {
    const handleResize = () => measureActiveTab(false);
    window.addEventListener('resize', handleResize);
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && filterGroupRef.current) {
      observer = new ResizeObserver(() => measureActiveTab(false));
      observer.observe(filterGroupRef.current);
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [measureActiveTab]);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current !== null) {
        window.clearTimeout(switchTimerRef.current);
      }
    };
  }, []);

  const handleSelectCategory = useCallback(
    (nextCategory: ProjectCategory) => {
      if (nextCategory === activeCategory) {
        return;
      }

      // Immediately start sliding the active tab indicator
      setActiveCategory(nextCategory);

      if (switchTimerRef.current !== null) {
        window.clearTimeout(switchTimerRef.current);
        switchTimerRef.current = null;
      }

      const commitCategorySwap = () => {
        // Anchor scroll to pin start with 0px visual jump before outer height changes
        const outerEl = outerRef.current;
        if (outerEl) {
          const anchorY = computeCategorySwitchScrollTarget({
            currentWindowScrollY: window.scrollY,
            outerTopInViewport: outerEl.getBoundingClientRect().top,
            stickyTopOffset: scrollMetrics.stickyTop
          });
          if (anchorY !== null) {
            syncSourceRef.current = 'track';
            expectedWindowScrollYRef.current = anchorY;
            if (onSmoothScrollToY) {
              onSmoothScrollToY(anchorY, { immediate: true });
            } else {
              window.scrollTo({ top: anchorY, behavior: 'instant' as ScrollBehavior });
            }
          }
        }

        setDisplayedCategory(nextCategory);
        setActiveIndex(1);
        setTransitionCycle((prev) => prev + 1);
        setIsSwitchingCategory(false);
      };

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion) {
        commitCategorySwap();
        return;
      }

      setIsSwitchingCategory(true);
      switchTimerRef.current = window.setTimeout(() => {
        switchTimerRef.current = null;
        commitCategorySwap();
      }, TAB_EXIT_MS);
    },
    [activeCategory, scrollMetrics.stickyTop, onSmoothScrollToY]
  );

  const applyCardAnimations = useCallback((progress: number) => {
    const trackEl = trackRef.current;
    if (!trackEl) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const hasOverflow = trackEl.scrollWidth - trackEl.clientWidth > 8;

    const trackRect = trackEl.getBoundingClientRect();
    const focusX = computeTrackFocusX(trackRect.left, trackRect.width, progress);

    cardRefs.current.forEach((cardEl, index) => {
      if (!cardEl) {
        return;
      }
      const imgWrapEl = imageParallaxRefs.current[index];

      if (reducedMotion || !hasOverflow) {
        cardEl.style.transform = '';
        cardEl.style.opacity = '';
        if (imgWrapEl) {
          imgWrapEl.style.transform = '';
        }
        return;
      }

      const rect = cardEl.getBoundingClientRect();
      const cardCenterX = rect.left + rect.width / 2;
      const { scale, opacity, parallaxX } = computeCardMotion(
        cardCenterX,
        focusX,
        trackRect.width
      );

      cardEl.style.transform = `scale(${scale})`;
      cardEl.style.opacity = String(opacity);
      if (imgWrapEl) {
        imgWrapEl.style.transform = `translate3d(${parallaxX}px, 0, 0) scale(1.06)`;
      }
    });
  }, []);

  const updateProgressIndicators = useCallback(
    (progress: number) => {
      const clampedProgress = clamp(progress, 0, 1);
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${clampedProgress})`;
      }
      const total = visibleProjects.length;
      if (total > 0) {
        const nextIndex = Math.min(
          total,
          Math.max(1, Math.round(clampedProgress * (total - 1)) + 1)
        );
        setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
      }
      applyCardAnimations(clampedProgress);
    },
    [visibleProjects.length, applyCardAnimations]
  );

  const measureLayout = useCallback(() => {
    const stickyEl = stickyRef.current;
    const innerEl = innerRef.current;
    const trackEl = trackRef.current;
    if (!stickyEl || !innerEl || !trackEl) {
      return;
    }

    const maxH = Math.max(0, trackEl.scrollWidth - trackEl.clientWidth);
    const stickyH = stickyEl.offsetHeight;
    const contentH = innerEl.offsetHeight;
    const availableH = window.innerHeight - STICKY_TOP_OFFSET;
    const canPin = maxH > 8 && window.innerHeight >= 480;
    const effectiveStickyTop =
      contentH <= availableH
        ? STICKY_TOP_OFFSET
        : Math.max(0, window.innerHeight - contentH);

    setScrollMetrics((prev) => {
      // Extra 15% travel accommodates the cushioned entry & exit dwell scroll-breaks
      const nextPin = canPin ? Math.round(maxH * 1.15) : 0;
      if (
        prev.stickyHeight === stickyH &&
        prev.pinDistance === nextPin &&
        prev.maxHorizontalScroll === maxH &&
        prev.stickyTop === effectiveStickyTop
      ) {
        return prev;
      }
      return {
        stickyHeight: stickyH,
        pinDistance: nextPin,
        maxHorizontalScroll: maxH,
        stickyTop: effectiveStickyTop
      };
    });
  }, []);

  // Re-measure whenever filtered projects change or viewport resizes
  useEffect(() => {
    cardRefs.current = cardRefs.current.slice(0, visibleProjects.length);
    imageParallaxRefs.current = imageParallaxRefs.current.slice(0, visibleProjects.length);

    const trackEl = trackRef.current;
    if (trackEl) {
      syncSourceRef.current = 'window';
      expectedTrackScrollLeftRef.current = 0;
      trackEl.scrollLeft = 0;
      updateProgressIndicators(0);
    }

    const frame = requestAnimationFrame(() => {
      measureLayout();
      updateProgressIndicators(0);
    });

    const handleResize = () => {
      measureLayout();
      const t = trackRef.current;
      if (t) {
        const maxH = Math.max(0, t.scrollWidth - t.clientWidth);
        updateProgressIndicators(maxH > 0 ? t.scrollLeft / maxH : 0);
      }
    };
    window.addEventListener('resize', handleResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => measureLayout());
      if (stickyRef.current) {
        observer.observe(stickyRef.current);
      }
      if (innerRef.current) {
        observer.observe(innerRef.current);
      }
      if (trackRef.current) {
        observer.observe(trackRef.current);
      }
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [visibleProjects, measureLayout, updateProgressIndicators]);

  // Map vertical window scroll -> horizontal track scroll while pinned
  useEffect(() => {
    const syncFromWindow = () => {
      const outerEl = outerRef.current;
      const trackEl = trackRef.current;
      if (!outerEl || !trackEl) {
        return;
      }

      if (
        syncSourceRef.current === 'track' &&
        Math.abs(window.scrollY - expectedWindowScrollYRef.current) <= 2
      ) {
        syncSourceRef.current = null;
        return;
      }

      const { pinDistance, maxHorizontalScroll, stickyTop } = scrollMetrics;
      if (pinDistance <= 0 || maxHorizontalScroll <= 0) {
        updateProgressIndicators(0);
        return;
      }

      const { progress: rawProgress } = computeStickyHorizontalScroll({
        outerTopInViewport: outerEl.getBoundingClientRect().top,
        stickyTopOffset: stickyTop,
        pinDistance,
        maxHorizontalScroll
      });

      const easedProgress = computeEasedHorizontalProgress(rawProgress, PIN_EDGE_DWELL);
      const targetScrollLeft = easedProgress * maxHorizontalScroll;

      if (Math.abs(trackEl.scrollLeft - targetScrollLeft) > 0.5) {
        syncSourceRef.current = 'window';
        expectedTrackScrollLeftRef.current = targetScrollLeft;
        trackEl.scrollLeft = targetScrollLeft;
      }

      updateProgressIndicators(easedProgress);
    };

    const handleWindowScroll = () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      rafIdRef.current = requestAnimationFrame(syncFromWindow);
    };

    syncFromWindow();
    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      window.removeEventListener('scroll', handleWindowScroll);
    };
  }, [scrollMetrics, updateProgressIndicators]);

  // Map direct horizontal track scroll (trackpad swipe, touch, mouse drag) -> vertical window scroll
  const handleTrackScroll = () => {
    const trackEl = trackRef.current;
    const outerEl = outerRef.current;
    if (!trackEl || !outerEl) {
      return;
    }

    if (
      syncSourceRef.current === 'window' &&
      Math.abs(trackEl.scrollLeft - expectedTrackScrollLeftRef.current) <= 2
    ) {
      syncSourceRef.current = null;
      return;
    }

    const maxH = Math.max(0, trackEl.scrollWidth - trackEl.clientWidth);
    const progress = maxH > 0 ? clamp(trackEl.scrollLeft / maxH, 0, 1) : 0;
    updateProgressIndicators(progress);

    const { pinDistance, stickyTop } = scrollMetrics;
    if (pinDistance > 0 && maxH > 0) {
      const { targetWindowScrollY } = computeWindowScrollForHorizontalTrack({
        currentWindowScrollY: window.scrollY,
        outerTopInViewport: outerEl.getBoundingClientRect().top,
        stickyTopOffset: stickyTop,
        pinDistance,
        scrollLeft: trackEl.scrollLeft,
        maxHorizontalScroll: maxH
      });

      if (Math.abs(window.scrollY - targetWindowScrollY) > 1) {
        syncSourceRef.current = 'track';
        expectedWindowScrollYRef.current = targetWindowScrollY;
        window.scrollTo({
          top: targetWindowScrollY,
          behavior: 'instant' as ScrollBehavior
        });
      }
    }
  };

  // Gentle desktop mouse drag-to-scroll (does not interfere with links or buttons)
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button')) {
      return;
    }
    const trackEl = trackRef.current;
    if (!trackEl) {
      return;
    }
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startScrollLeft: trackEl.scrollLeft,
      didDrag: false
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const trackEl = trackRef.current;
    if (!drag.active || !trackEl) {
      return;
    }
    const deltaX = event.clientX - drag.startX;
    if (Math.abs(deltaX) > 6) {
      drag.didDrag = true;
    }
    if (drag.didDrag) {
      trackEl.scrollLeft = drag.startScrollLeft - deltaX;
    }
  };

  const endDrag = () => {
    dragStateRef.current.active = false;
    requestAnimationFrame(() => {
      dragStateRef.current.didDrag = false;
    });
  };

  const stepProject = (direction: -1 | 1) => {
    const total = visibleProjects.length;
    const trackEl = trackRef.current;
    const outerEl = outerRef.current;
    if (total <= 1 || !trackEl || !outerEl) {
      return;
    }

    const targetIndex = clamp(activeIndex + direction, 1, total);
    const targetFraction = (targetIndex - 1) / (total - 1);
    const { pinDistance, maxHorizontalScroll, stickyTop } = scrollMetrics;

    if (pinDistance > 0 && maxHorizontalScroll > 0) {
      const outerPageTop = window.scrollY + outerEl.getBoundingClientRect().top;
      const pinStartScrollY = outerPageTop - stickyTop;
      const rawProgressForStep =
        PIN_EDGE_DWELL + targetFraction * (1 - PIN_EDGE_DWELL * 2);
      const targetY = Math.max(0, pinStartScrollY + rawProgressForStep * pinDistance);

      if (onSmoothScrollToY) {
        onSmoothScrollToY(targetY);
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
      return;
    }

    const maxH = Math.max(0, trackEl.scrollWidth - trackEl.clientWidth);
    trackEl.scrollTo({
      left: targetFraction * maxH,
      behavior: 'smooth'
    });
  };

  const isPinnedLayout = scrollMetrics.pinDistance > 0;
  const hasHorizontalOverflow = scrollMetrics.maxHorizontalScroll > 8;

  return (
    <section id="projects">
      {/* Vertical-to-Horizontal Scroll Pin Wrapper */}
      <div
        ref={outerRef}
        style={
          isPinnedLayout
            ? { height: `${scrollMetrics.stickyHeight + scrollMetrics.pinDistance}px` }
            : undefined
        }
      >
        <div
          ref={stickyRef}
          style={isPinnedLayout ? { top: `${scrollMetrics.stickyTop}px` } : undefined}
          className={`${
            isPinnedLayout ? 'sticky ' : ''
          }flex min-h-[calc(100dvh-4rem)] flex-col justify-center`}
        >
          <div ref={innerRef} className="w-full py-2 sm:py-4 lg:py-4">
            {/* Centered Section Header + Animated Category Filter Tabs */}
            <div className="mx-auto w-full max-w-3xl px-6 text-center">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#1C1917] sm:text-4xl dark:text-[#F5F0EA]">
                Selected Work
              </h2>
              <p className="mx-auto mt-1.5 max-w-2xl text-sm leading-relaxed text-stone-600 sm:mt-2.5 sm:text-base dark:text-[#B8ADA2]">
                Real-world web apps and business tools built from scratch for clinics, restaurants, and travel operators—leading with my top 3 featured builds.
              </p>
              <p className="mt-2 font-mono text-xs text-stone-500 tabular-nums dark:text-[#A99D91]">
                {PROJECTS.length} Live Demos · {PROJECTS.length + MORE_GITHUB_REPOS.length} Public GitHub Repos · Built for real use cases
              </p>

              {/* Interactive Category Filter with Smooth Gliding Active Indicator */}
              <div className="mt-3.5 flex justify-center sm:mt-5">
                <div
                  ref={filterGroupRef}
                  role="group"
                  aria-label="Filter projects by type"
                  className="relative mx-auto grid w-full max-w-md grid-cols-2 items-center gap-1 rounded-lg border border-stone-200 bg-white p-1 sm:inline-flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center dark:border-white/[0.08] dark:bg-[#1B1815]"
                >
                  {/* Gliding Warm-Gold Indicator */}
                  <span
                    aria-hidden="true"
                    data-testid="project-filter-indicator"
                    className={`pointer-events-none absolute top-0 left-0 rounded-md bg-[#D4A574] shadow-xs will-change-transform ${
                      tabIndicator.ready ? 'opacity-100' : 'opacity-0'
                    } ${
                      tabIndicator.animate
                        ? 'transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                        : ''
                    }`}
                    style={{
                      width: `${tabIndicator.width}px`,
                      height: `${tabIndicator.height}px`,
                      transform: `translate3d(${tabIndicator.left}px, ${tabIndicator.top}px, 0)`
                    }}
                  />

                  {PROJECT_FILTERS.map((filter) => {
                    const isActive = activeCategory === filter.id;
                    return (
                      <button
                        key={filter.id}
                        ref={(el) => {
                          tabButtonRefs.current[filter.id] = el;
                        }}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleSelectCategory(filter.id)}
                        className={`relative z-10 inline-flex min-h-[38px] items-center justify-center rounded-md px-3 py-1.5 text-center text-xs transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'font-semibold text-[#14110E]'
                            : 'font-medium text-stone-600 hover:text-[#1C1917] dark:text-[#B8ADA2] dark:hover:text-[#F5F0EA]'
                        }`}
                      >
                        {filter.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Horizontally Scrollable Cards Track (smooth fade/settle on category switch) */}
            <div
              ref={trackRef}
              data-testid="projects-horizontal-track"
              onScroll={handleTrackScroll}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onPointerLeave={endDrag}
              className={`no-scrollbar mt-4 flex gap-5 overflow-x-auto py-3 -my-3 sm:mt-6 sm:gap-7 select-none transition-[opacity,transform] duration-150 ease-out will-change-[opacity,transform] ${
                hasHorizontalOverflow ? 'cursor-grab active:cursor-grabbing' : ''
              } ${
                isSwitchingCategory
                  ? 'opacity-0 translate-y-1.5 pointer-events-none'
                  : 'opacity-100 translate-y-0'
              } ${
                visibleProjects.length <= 2
                  ? 'px-[max(1.5rem,calc(50vw-166px))] md:justify-center md:px-6'
                  : 'pl-[max(1.5rem,calc(50vw-166px))] pr-[max(1.5rem,calc(50vw-166px))] md:pl-[max(2rem,calc(40vw-24px))] md:pr-[max(2rem,calc(50vw-190px))]'
              }`}
            >
              {visibleProjects.map((project, index) => (
                <article
                  key={`${displayedCategory}-${transitionCycle}-${project.id}`}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  className="w-[82vw] max-w-[332px] shrink-0 will-change-transform sm:w-[370px] sm:max-w-none lg:w-[380px] transition-opacity duration-150"
                >
                  <div
                    style={
                      transitionCycle > 0
                        ? { animationDelay: `${Math.min(index * 45, 225)}ms` }
                        : undefined
                    }
                    className={`${
                      transitionCycle > 0 ? 'project-card-enter ' : ''
                    }group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-all duration-200 hover:-translate-y-1.5 hover:border-[#B07E49]/45 dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/40`}
                  >
                    {/* Clickable Preview Image with subtle horizontal parallax */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!dragStateRef.current.didDrag) {
                          onSelectProject(project);
                        }
                      }}
                      aria-label={`View details for ${project.title}`}
                      className="relative h-36 w-full overflow-hidden border-b border-stone-200 bg-stone-100 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D4A574] sm:h-44 lg:h-48 dark:border-white/[0.08] dark:bg-[#12100E] cursor-pointer"
                    >
                      <div
                        ref={(el) => {
                          imageParallaxRefs.current[index] = el;
                        }}
                        className="h-full w-full will-change-transform"
                      >
                        <SafeImage
                          src={project.image}
                          alt={`Preview of ${project.title}`}
                          fallbackTitle={project.title}
                          fallbackSubtitle={project.tag}
                          className="h-full w-full"
                          imgClassName={`h-full w-full transition-transform duration-300 group-hover:scale-[1.04] ${project.imageCropClass}`}
                        />
                      </div>
                    </button>

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-[#A99D91]">
                          <span className="font-mono tabular-nums text-stone-400 dark:text-[#8E8276]">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#9A6B3B] dark:text-[#D4A574]">
                            {project.tag}
                          </span>
                          {project.featured ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[11px] uppercase tracking-wider text-[#1C1917] dark:text-[#F5F0EA]">
                                Featured
                              </span>
                            </>
                          ) : null}
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{project.year}</span>
                        </div>

                        <h3 className="mt-1.5 font-display text-lg font-semibold tracking-tight text-[#1C1917] sm:mt-2 sm:text-xl dark:text-[#F5F0EA]">
                          {project.title}
                        </h3>

                        <p className="mt-1.5 text-sm leading-relaxed text-stone-600 sm:mt-2 dark:text-[#C5BBB0]">
                          {project.description}
                        </p>

                        {/* Clean Unboxed Tech Stack */}
                        <p className="mt-3 font-mono text-xs text-stone-500 sm:mt-3.5 dark:text-[#A99D91]">
                          {project.technologies.join(' · ')}
                        </p>
                      </div>

                      {/* Action Row */}
                      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-stone-200 pt-2.5 sm:mt-5 sm:pt-3.5 dark:border-white/[0.08]">
                        <div className="flex items-center gap-3 sm:gap-4">
                          <a
                            href={project.liveLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#9A6B3B] transition-colors hover:text-[#7E542B] sm:text-sm dark:text-[#D4A574] dark:hover:text-[#E5BC90] whitespace-nowrap"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            Live Demo
                          </a>

                          <a
                            href={project.codeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-stone-600 transition-colors hover:text-[#1C1917] sm:text-sm dark:text-[#B8ADA2] dark:hover:text-[#F5F0EA] whitespace-nowrap"
                          >
                            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                            GitHub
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
                  </div>
                </article>
              ))}
            </div>

            {/* Subtle Centered Scroll Progress Hairline & Stepper Controls (kept mounted to prevent vertical layout shift) */}
            <div
              aria-hidden={!hasHorizontalOverflow}
              className={`mx-auto mt-4 flex h-9 w-full max-w-2xl items-center justify-between gap-4 px-6 transition-opacity duration-200 sm:mt-5 ${
                hasHorizontalOverflow && !isSwitchingCategory
                  ? 'opacity-100'
                  : 'pointer-events-none opacity-0'
              }`}
            >
              <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-stone-200 dark:bg-white/[0.08]">
                <div
                  ref={progressFillRef}
                  className="h-full w-full origin-left bg-[#B07E49] will-change-transform dark:bg-[#D4A574]"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
              <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-[#A99D91]">
                <span className="hidden sm:inline">Scroll vertically or sideways</span>
                <span className="font-mono tabular-nums">
                  {String(activeIndex).padStart(2, '0')} /{' '}
                  {String(visibleProjects.length).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    tabIndex={hasHorizontalOverflow ? 0 : -1}
                    onClick={() => stepProject(-1)}
                    disabled={activeIndex <= 1}
                    aria-label="Previous project"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-700 transition-colors hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] disabled:cursor-not-allowed disabled:opacity-35 dark:border-white/[0.1] dark:bg-[#1A1714] dark:text-[#D9CFC4] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    tabIndex={hasHorizontalOverflow ? 0 : -1}
                    onClick={() => stepProject(1)}
                    disabled={activeIndex >= visibleProjects.length}
                    aria-label="Next project"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-700 transition-colors hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] disabled:cursor-not-allowed disabled:opacity-35 dark:border-white/[0.1] dark:bg-[#1A1714] dark:text-[#D9CFC4] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Also on GitHub: Open-Source & Full-Stack Codebases */}
      <div className="mx-auto max-w-6xl px-6 pb-16 lg:pb-20">
        <RevealOnScroll>
          <div className="border-t border-stone-200 pt-10 dark:border-white/[0.08]">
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
                  className="group flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#B07E49]/45 dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/40"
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
        </RevealOnScroll>
      </div>
    </section>
  );
}
