import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Pause,
  Play
} from 'lucide-react';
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
  computeCircularCardLayout,
  computeShortestCircularDelta,
  filterProjectsByCategory,
  normalizeCircularIndex,
  stepCarouselSpring,
  summarizeGitHubActivity,
  type GitHubActivitySummary,
  type GitHubRepoPayload,
  type GitHubUserPayload
} from '../utils/portfolioLogic';
import { SafeImage } from './SafeImage';
import { RevealOnScroll } from './RevealOnScroll';
import { TechLogoList } from './TechLogo';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
  onSmoothScrollToY?: (y: number, options?: { immediate?: boolean }) => void;
}

const TAB_EXIT_MS = 125;
const AUTO_ORBIT_MS = 4200;
const GITHUB_USERNAME = 'PsychoUdit';
const GITHUB_CACHE_KEY = 'udit-portfolio-github-summary-v1';

interface StageMetrics {
  cardWidth: number;
  spacing: number;
  stageHeight: number;
}

function computeResponsiveCardDims(stageWidth: number): { cardWidth: number; spacing: number } {
  if (stageWidth >= 1024) {
    return { cardWidth: 380, spacing: 396 };
  }
  if (stageWidth >= 640) {
    return { cardWidth: 352, spacing: 368 };
  }
  const cardWidth = Math.max(276, Math.min(Math.round(stageWidth * 0.82), 328));
  return { cardWidth, spacing: Math.round(cardWidth * 0.96) };
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [displayedCategory, setDisplayedCategory] = useState<ProjectCategory>('all');
  const [isSwitchingCategory, setIsSwitchingCategory] = useState(false);
  const [transitionCycle, setTransitionCycle] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlayEnabled, setAutoPlayEnabled] = useState(true);
  const [autoPlayPaused, setAutoPlayPaused] = useState(false);
  const [autoPlayCycle, setAutoPlayCycle] = useState(0);

  const [tabIndicator, setTabIndicator] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
    animate: false
  });

  const [stageMetrics, setStageMetrics] = useState<StageMetrics>({
    cardWidth: 380,
    spacing: 396,
    stageHeight: 540
  });

  const [githubSummary, setGithubSummary] = useState<GitHubActivitySummary | null>(() => {
    try {
      const cached = sessionStorage.getItem(GITHUB_CACHE_KEY);
      if (!cached) {
        return null;
      }
      const parsed = JSON.parse(cached) as GitHubActivitySummary;
      if (parsed && typeof parsed.publicRepos === 'number' && Array.isArray(parsed.topLanguages)) {
        return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const filterGroupRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hasMeasuredTabRef = useRef(false);
  const switchTimerRef = useRef<number | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const cardInnerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const spotlightRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageParallaxRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Continuous circular ring spring physics state (kept in refs for 60fps zero-re-render glides)
  const currentPosRef = useRef(0);
  const velocityRef = useRef(0);
  const targetStepRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const wheelCooldownRef = useRef(0);
  const interactionPauseRef = useRef({ hover: false, focus: false, drag: false });
  const spacingRef = useRef(stageMetrics.spacing);
  spacingRef.current = stageMetrics.spacing;

  const dragStateRef = useRef({
    pointerId: -1,
    active: false,
    lockedAxis: null as 'x' | 'y' | null,
    startX: 0,
    startY: 0,
    startPos: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    didDrag: false
  });

  const visibleProjects = useMemo(
    () => filterProjectsByCategory(PROJECTS, displayedCategory),
    [displayedCategory]
  );

  const visibleCount = visibleProjects.length;
  const visibleCountRef = useRef(visibleCount);
  visibleCountRef.current = visibleCount;

  // Measure active filter button for smooth 2D gliding indicator
  const measureActiveTab = useCallback(
    (shouldAnimate: boolean) => {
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
    },
    [activeCategory]
  );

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
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  // Fetch real public GitHub stats once per session with graceful fallback
  useEffect(() => {
    if (githubSummary) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 7000);

    const loadGitHubSummary = async () => {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
            headers: { Accept: 'application/vnd.github+json' },
            signal: controller.signal
          }),
          fetch(
            `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`,
            {
              headers: { Accept: 'application/vnd.github+json' },
              signal: controller.signal
            }
          )
        ]);

        if (!userRes.ok || !reposRes.ok) {
          return;
        }

        const userData = (await userRes.json()) as GitHubUserPayload;
        const reposData = (await reposRes.json()) as GitHubRepoPayload[];
        if (!Array.isArray(reposData)) {
          return;
        }

        const summary = summarizeGitHubActivity(userData, reposData);
        setGithubSummary(summary);
        try {
          sessionStorage.setItem(GITHUB_CACHE_KEY, JSON.stringify(summary));
        } catch {
          // ignore storage errors
        }
      } catch {
        // silently fall back to verified local portfolio counts
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    void loadGitHubSummary();
    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [githubSummary]);

  // Apply GPU-composited 3D circular arc transforms, banking, and depth-of-field blur
  const applyCircularTransforms = useCallback((virtualPos: number, angularVelocity = 0) => {
    const total = visibleCountRef.current;
    const spacing = spacingRef.current;

    cardRefs.current.forEach((cardEl, index) => {
      if (!cardEl || index >= total) {
        return;
      }

      const layout = computeCircularCardLayout({
        itemIndex: index,
        virtualPos,
        total,
        spacing,
        velocity: angularVelocity
      });

      cardEl.style.transform = `translate3d(${layout.translateX}px, ${layout.translateY}px, 0) perspective(1150px) rotateY(${layout.rotateY}deg) rotateZ(${layout.rotateZ}deg) scale(${layout.scale})`;
      cardEl.style.opacity = String(layout.opacity);
      cardEl.style.zIndex = String(layout.zIndex);
      cardEl.style.pointerEvents = layout.isInteractive ? 'auto' : 'none';
      cardEl.style.visibility = layout.opacity <= 0.005 ? 'hidden' : 'visible';
      cardEl.style.filter =
        layout.blurPx > 0.05 || layout.brightness < 0.995
          ? `blur(${layout.blurPx}px) brightness(${layout.brightness})`
          : '';
      cardEl.dataset.carouselOffset = String(Math.round(layout.offset));

      const imgWrapEl = imageParallaxRefs.current[index];
      if (imgWrapEl) {
        const parallaxX = clamp(-layout.offset * 15, -24, 24);
        const imgScale = layout.isActive ? 1.04 : 1.08;
        imgWrapEl.style.transform =
          total > 1 ? `translate3d(${parallaxX.toFixed(2)}px, 0, 0) scale(${imgScale})` : '';
      }
    });
  }, []);

  const syncPauseState = useCallback(() => {
    const { hover, focus, drag } = interactionPauseRef.current;
    const hidden = typeof document !== 'undefined' && document.hidden;
    setAutoPlayPaused(hover || focus || drag || hidden);
  }, []);

  const stopAnimationLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastFrameTimeRef.current = null;
  }, []);

  const startAnimationLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      currentPosRef.current = targetStepRef.current;
      velocityRef.current = 0;
      applyCircularTransforms(currentPosRef.current, 0);
      return;
    }

    const tick = (now: number) => {
      const prevTime = lastFrameTimeRef.current ?? now;
      const dt = Math.min((now - prevTime) / 1000, 0.04);
      lastFrameTimeRef.current = now;

      const stepped = stepCarouselSpring({
        position: currentPosRef.current,
        velocity: velocityRef.current,
        target: targetStepRef.current,
        dt: Math.max(dt, 0.008)
      });

      currentPosRef.current = stepped.position;
      velocityRef.current = stepped.velocity;
      applyCircularTransforms(stepped.position, stepped.velocity);

      if (stepped.settled) {
        rafIdRef.current = null;
        lastFrameTimeRef.current = null;
        return;
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [applyCircularTransforms]);

  const commitTargetStep = useCallback(
    (nextStep: number, initialVelocity?: number) => {
      const total = visibleCountRef.current;
      if (total <= 1) {
        targetStepRef.current = 0;
        currentPosRef.current = 0;
        velocityRef.current = 0;
        setActiveIndex(0);
        applyCircularTransforms(0, 0);
        return;
      }

      targetStepRef.current = nextStep;
      if (typeof initialVelocity === 'number' && Number.isFinite(initialVelocity)) {
        velocityRef.current = initialVelocity;
      }
      const nextNormalized = normalizeCircularIndex(nextStep, total);
      setActiveIndex((prev) => (prev === nextNormalized ? prev : nextNormalized));
      setAutoPlayCycle((prev) => prev + 1);
      startAnimationLoop();
    },
    [applyCircularTransforms, startAnimationLoop]
  );

  const stepCircular = useCallback(
    (delta: number) => {
      if (visibleCountRef.current <= 1 || delta === 0) {
        return;
      }
      commitTargetStep(targetStepRef.current + delta);
    },
    [commitTargetStep]
  );

  const jumpToIndex = useCallback(
    (destinationIndex: number) => {
      const total = visibleCountRef.current;
      if (total <= 1) {
        return;
      }
      const currentNorm = normalizeCircularIndex(targetStepRef.current, total);
      const delta = computeShortestCircularDelta(currentNorm, destinationIndex, total);
      if (delta !== 0) {
        commitTargetStep(targetStepRef.current + delta);
      }
    },
    [commitTargetStep]
  );

  // Automatic circular orbit timer (pauses cleanly on hover, focus, drag, hidden tab, or reduced motion)
  useEffect(() => {
    const handleVisibility = () => syncPauseState();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [syncPauseState]);

  useEffect(() => {
    if (!autoPlayEnabled || autoPlayPaused || visibleCount <= 1 || isSwitchingCategory) {
      return;
    }
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      return;
    }

    const timer = window.setTimeout(() => {
      stepCircular(1);
    }, AUTO_ORBIT_MS);

    return () => window.clearTimeout(timer);
  }, [autoPlayEnabled, autoPlayPaused, visibleCount, isSwitchingCategory, autoPlayCycle, stepCircular]);

  // Measure carousel stage width & tallest card height so the circular arc never clips or overlaps controls
  const measureStage = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) {
      return;
    }

    const stageWidth = stageEl.clientWidth || window.innerWidth;
    const { cardWidth, spacing } = computeResponsiveCardDims(stageWidth);

    let maxCardHeight = 0;
    for (let i = 0; i < visibleCountRef.current; i += 1) {
      const cardEl = cardRefs.current[i];
      if (cardEl) {
        maxCardHeight = Math.max(maxCardHeight, cardEl.offsetHeight);
      }
    }

    const stageHeight = maxCardHeight > 0 ? maxCardHeight + 36 : 516;
    spacingRef.current = spacing;

    setStageMetrics((prev) => {
      if (
        prev.cardWidth === cardWidth &&
        prev.spacing === spacing &&
        Math.abs(prev.stageHeight - stageHeight) <= 2
      ) {
        return prev;
      }
      return { cardWidth, spacing, stageHeight };
    });

    applyCircularTransforms(currentPosRef.current, velocityRef.current);
  }, [applyCircularTransforms]);

  useLayoutEffect(() => {
    cardRefs.current = cardRefs.current.slice(0, visibleProjects.length);
    cardInnerRefs.current = cardInnerRefs.current.slice(0, visibleProjects.length);
    spotlightRefs.current = spotlightRefs.current.slice(0, visibleProjects.length);
    imageParallaxRefs.current = imageParallaxRefs.current.slice(0, visibleProjects.length);
    stopAnimationLoop();
    currentPosRef.current = 0;
    velocityRef.current = 0;
    targetStepRef.current = 0;
    setActiveIndex(0);
    setAutoPlayCycle((prev) => prev + 1);
    measureStage();
    applyCircularTransforms(0, 0);
  }, [visibleProjects, measureStage, applyCircularTransforms, stopAnimationLoop]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      measureStage();
      applyCircularTransforms(currentPosRef.current);
    });

    const handleResize = () => measureStage();
    window.addEventListener('resize', handleResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => measureStage());
      if (stageRef.current) {
        observer.observe(stageRef.current);
      }
      cardRefs.current.forEach((el) => {
        if (el) {
          observer?.observe(el);
        }
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [visibleProjects, measureStage, applyCircularTransforms]);

  const handleSelectCategory = useCallback(
    (nextCategory: ProjectCategory) => {
      if (nextCategory === activeCategory) {
        return;
      }

      setActiveCategory(nextCategory);

      if (switchTimerRef.current !== null) {
        window.clearTimeout(switchTimerRef.current);
        switchTimerRef.current = null;
      }

      const commitCategorySwap = () => {
        stopAnimationLoop();
        currentPosRef.current = 0;
        targetStepRef.current = 0;
        setDisplayedCategory(nextCategory);
        setActiveIndex(0);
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
    [activeCategory, stopAnimationLoop]
  );

  // Smooth horizontal drag / touch swipe (preserves native vertical page scroll)
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (visibleCountRef.current <= 1) {
      return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button')) {
      return;
    }

    stopAnimationLoop();
    interactionPauseRef.current.drag = true;
    syncPauseState();
    const now = performance.now();
    dragStateRef.current = {
      pointerId: event.pointerId,
      active: true,
      lockedAxis: null,
      startX: event.clientX,
      startY: event.clientY,
      startPos: currentPosRef.current,
      lastX: event.clientX,
      lastTime: now,
      velocityX: 0,
      didDrag: false
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) {
      return;
    }

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (!drag.lockedAxis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        return;
      }
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        drag.lockedAxis = 'y';
        drag.active = false;
        interactionPauseRef.current.drag = false;
        syncPauseState();
        return;
      }
      drag.lockedAxis = 'x';
      drag.didDrag = true;
      stageRef.current?.setPointerCapture?.(event.pointerId);
    }

    const now = performance.now();
    const dt = Math.max(now - drag.lastTime, 1);
    drag.velocityX = (event.clientX - drag.lastX) / dt;
    drag.lastX = event.clientX;
    drag.lastTime = now;

    const spacing = Math.max(spacingRef.current, 240);
    const nextPos = drag.startPos - dx / spacing;
    const liveAngularVel = clamp((-drag.velocityX * 1000) / spacing, -6, 6);
    currentPosRef.current = nextPos;
    velocityRef.current = liveAngularVel;
    applyCircularTransforms(nextPos, liveAngularVel);

    const previewIndex = normalizeCircularIndex(nextPos, visibleCountRef.current);
    setActiveIndex((prev) => (prev === previewIndex ? prev : previewIndex));
  };

  const finishDrag = (event?: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active) {
      return;
    }
    if (event && drag.pointerId === event.pointerId) {
      try {
        stageRef.current?.releasePointerCapture?.(event.pointerId);
      } catch {
        // ignore if pointer capture was not active
      }
    }

    const wasDragged = drag.didDrag;
    const spacing = Math.max(spacingRef.current, 240);
    const angularReleaseVelocity = clamp((-drag.velocityX * 1000) / spacing, -7, 7);
    // Allow expressive fast flicks to spin smoothly by 1-2 cards around the ring
    const velocityBias = clamp(-drag.velocityX * 1.15, -1.85, 1.85);
    drag.active = false;
    drag.lockedAxis = null;
    interactionPauseRef.current.drag = false;
    syncPauseState();

    if (wasDragged) {
      const snappedStep = Math.round(currentPosRef.current + velocityBias);
      commitTargetStep(snappedStep, angularReleaseVelocity);
    }

    requestAnimationFrame(() => {
      dragStateRef.current.didDrag = false;
    });
  };

  // Interactive pointer-tracked 3D micro-tilt + warm specular spotlight on the active center card
  const handleActiveCardPointerMove = (
    index: number,
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.pointerType !== 'mouse' || dragStateRef.current.active) {
      return;
    }
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      return;
    }

    const innerEl = cardInnerRefs.current[index];
    const spotEl = spotlightRefs.current[index];
    if (!innerEl) {
      return;
    }

    const rect = innerEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }

    const px = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const py = clamp((event.clientY - rect.top) / rect.height, 0, 1);
    const tiltX = (0.5 - py) * 5.2;
    const tiltY = (px - 0.5) * 6.4;

    innerEl.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translate3d(0, -4px, 0)`;

    if (spotEl) {
      spotEl.style.opacity = '1';
      spotEl.style.background = `radial-gradient(300px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(212, 165, 116, 0.16), transparent 70%)`;
    }
  };

  const handleActiveCardPointerLeave = (index: number) => {
    const innerEl = cardInnerRefs.current[index];
    const spotEl = spotlightRefs.current[index];
    if (innerEl) {
      innerEl.style.transform = '';
    }
    if (spotEl) {
      spotEl.style.opacity = '0';
    }
  };

  // Horizontal trackpad wheel swipe spins the circular carousel without blocking vertical scroll
  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (visibleCountRef.current <= 1) {
      return;
    }
    const absX = Math.abs(event.deltaX);
    const absY = Math.abs(event.deltaY);
    if (absX < 18 || absX < absY * 1.25) {
      return;
    }
    event.preventDefault();
    const now = performance.now();
    if (now - wheelCooldownRef.current < 280) {
      return;
    }
    wheelCooldownRef.current = now;
    stepCircular(event.deltaX > 0 ? 1 : -1);
  };

  const handleStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (visibleCountRef.current <= 1) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepCircular(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepCircular(1);
    }
  };

  const hasMultiple = visibleProjects.length > 1;

  return (
    <section id="projects" className="pt-5 pb-16 lg:pt-8 lg:pb-20">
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
        <div className="mt-4 flex justify-center sm:mt-5">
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

      {/* Circular Horizontal Carousel Stage */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected projects circular carousel"
        onKeyDown={handleStageKeyDown}
        onMouseEnter={() => {
          interactionPauseRef.current.hover = true;
          syncPauseState();
        }}
        onMouseLeave={() => {
          interactionPauseRef.current.hover = false;
          syncPauseState();
        }}
        onFocusCapture={() => {
          interactionPauseRef.current.focus = true;
          syncPauseState();
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            interactionPauseRef.current.focus = false;
            syncPauseState();
          }
        }}
        className="relative mt-5 overflow-x-clip sm:mt-7"
      >
        {/* Soft Breathing Ambient Spotlight Behind Active Focal Card */}
        <div
          aria-hidden="true"
          className="carousel-ambient-glow pointer-events-none absolute top-6 left-1/2 z-0 h-[340px] w-[420px] rounded-full bg-[#D4A574]/14 blur-3xl sm:w-[540px] dark:bg-[#D4A574]/[0.08]"
        />

        {/* Subtle Editorial Edge Masks */}
        {hasMultiple ? (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-30 hidden w-20 bg-gradient-to-r from-[#FAF8F5] via-[#FAF8F5]/75 to-transparent sm:block lg:w-32 dark:from-[#12100E] dark:via-[#12100E]/75"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-30 hidden w-20 bg-gradient-to-l from-[#FAF8F5] via-[#FAF8F5]/75 to-transparent sm:block lg:w-32 dark:from-[#12100E] dark:via-[#12100E]/75"
            />
          </>
        ) : null}

        {/* Flanking Desktop Circular Navigation Buttons */}
        {hasMultiple ? (
          <>
            <button
              type="button"
              onClick={() => stepCircular(-1)}
              aria-label="Previous project"
              className="absolute top-[44%] left-4 z-40 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-stone-200/90 bg-white/95 text-stone-700 shadow-md backdrop-blur-xs transition-all duration-150 hover:scale-105 hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] md:inline-flex lg:left-8 dark:border-white/[0.12] dark:bg-[#1A1714]/95 dark:text-[#E7DFD6] dark:hover:border-[#D4A574]/60 dark:hover:text-[#D4A574] cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepCircular(1)}
              aria-label="Next project"
              className="absolute top-[44%] right-4 z-40 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-stone-200/90 bg-white/95 text-stone-700 shadow-md backdrop-blur-xs transition-all duration-150 hover:scale-105 hover:border-[#B07E49] hover:text-[#9A6B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] md:inline-flex lg:right-8 dark:border-white/[0.12] dark:bg-[#1A1714]/95 dark:text-[#E7DFD6] dark:hover:border-[#D4A574]/60 dark:hover:text-[#D4A574] cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        ) : null}

        {/* Circular Orbit Surface */}
        <div
          ref={stageRef}
          data-testid="projects-circular-carousel"
          data-active-index={activeIndex}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onWheel={handleWheel}
          style={{ height: `${stageMetrics.stageHeight}px`, touchAction: 'pan-y' }}
          className={`relative mx-auto w-full select-none transition-[opacity,transform] duration-150 ease-out will-change-[opacity,transform] ${
            hasMultiple ? 'cursor-grab active:cursor-grabbing' : ''
          } ${
            isSwitchingCategory
              ? 'opacity-0 translate-y-1.5 pointer-events-none'
              : 'opacity-100 translate-y-0'
          }`}
        >
          {visibleProjects.map((project, index) => {
            const isCenter = index === activeIndex;

            return (
              <article
                key={`${displayedCategory}-${transitionCycle}-${project.id}`}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                aria-current={isCenter ? 'true' : undefined}
                data-project-id={project.id}
                data-active={isCenter ? 'true' : 'false'}
                style={{
                  width: `${stageMetrics.cardWidth}px`,
                  marginLeft: `${-stageMetrics.cardWidth / 2}px`
                }}
                className="absolute top-2 left-1/2 will-change-transform"
              >
                <div
                  ref={(el) => {
                    cardInnerRefs.current[index] = el;
                  }}
                  onPointerMove={
                    isCenter ? (e) => handleActiveCardPointerMove(index, e) : undefined
                  }
                  onPointerLeave={
                    isCenter ? () => handleActiveCardPointerLeave(index) : undefined
                  }
                  style={
                    transitionCycle > 0
                      ? { animationDelay: `${Math.min(index * 40, 200)}ms` }
                      : undefined
                  }
                  className={`${
                    transitionCycle > 0 ? 'project-card-enter ' : ''
                  }group relative flex min-h-[452px] flex-col overflow-hidden rounded-2xl border bg-white transition-[border-color,box-shadow,transform] duration-200 ease-out will-change-transform sm:min-h-[488px] dark:bg-[#1A1714] ${
                    isCenter
                      ? 'border-[#B07E49]/50 shadow-2xl shadow-stone-900/[0.09] dark:border-[#D4A574]/45 dark:shadow-black/55'
                      : 'border-stone-200 shadow-sm dark:border-white/[0.08]'
                  }`}
                >
                  {/* Interactive Pointer-Tracked Warm Specular Spotlight */}
                  <div
                    ref={(el) => {
                      spotlightRefs.current[index] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 rounded-2xl opacity-0 transition-opacity duration-300"
                  />
                  {/* Side Card Click-to-Center Overlay */}
                  {!isCenter && hasMultiple ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (!dragStateRef.current.didDrag) {
                          jumpToIndex(index);
                        }
                      }}
                      aria-label={`Focus ${project.title}`}
                      className="absolute inset-0 z-30 cursor-pointer rounded-2xl bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D4A574]"
                    />
                  ) : null}

                  {/* Clickable Preview Image with subtle horizontal parallax */}
                  <button
                    type="button"
                    tabIndex={isCenter ? 0 : -1}
                    onClick={() => {
                      if (!dragStateRef.current.didDrag) {
                        onSelectProject(project);
                      }
                    }}
                    aria-label={`View details for ${project.title}`}
                    className="relative h-40 w-full overflow-hidden border-b border-stone-200 bg-stone-100 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D4A574] sm:h-44 lg:h-48 dark:border-white/[0.08] dark:bg-[#12100E] cursor-pointer"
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

                      {/* Clean Unboxed Tech Stack Logos */}
                      <div className="mt-3.5 sm:mt-4">
                        <TechLogoList
                          items={project.technologies}
                          size="sm"
                          layout="row"
                          focusable={isCenter}
                          ariaLabel={`${project.title} tech stack`}
                        />
                      </div>
                    </div>

                    {/* Action Row */}
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-200 pt-3 sm:mt-5 sm:pt-3.5 dark:border-white/[0.08]">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <a
                          href={project.liveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={isCenter ? 0 : -1}
                          className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#9A6B3B] transition-colors hover:text-[#7E542B] sm:text-sm dark:text-[#D4A574] dark:hover:text-[#E5BC90] whitespace-nowrap"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          Live Demo
                        </a>

                        <a
                          href={project.codeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={isCenter ? 0 : -1}
                          className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-stone-600 transition-colors hover:text-[#1C1917] sm:text-sm dark:text-[#B8ADA2] dark:hover:text-[#F5F0EA] whitespace-nowrap"
                        >
                          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                          GitHub
                        </a>
                      </div>

                      <button
                        type="button"
                        tabIndex={isCenter ? 0 : -1}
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
            );
          })}
        </div>

        {/* Circular Carousel Pagination Bar & Controls */}
        {hasMultiple ? (
          <div className="mx-auto mt-1 flex max-w-xl flex-col items-center gap-3 px-6">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <button
                type="button"
                onClick={() => stepCircular(-1)}
                aria-label="Rotate to previous project"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 transition-all duration-150 hover:scale-105 hover:border-[#B07E49] hover:text-[#9A6B3B] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:bg-[#1A1714] dark:text-[#D9CFC4] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div
                role="tablist"
                aria-label="Choose a project slide"
                className="flex items-center gap-2"
              >
                {visibleProjects.map((project, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show project ${index + 1}: ${project.title}`}
                      onClick={() => jumpToIndex(index)}
                      className="group inline-flex h-7 items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] cursor-pointer"
                    >
                      <span
                        className={`relative block h-1.5 overflow-hidden rounded-full transition-all duration-300 ${
                          isActive
                            ? 'w-9 bg-stone-200 dark:bg-white/[0.14]'
                            : 'w-2 bg-stone-300 group-hover:bg-stone-400 dark:bg-white/[0.18] dark:group-hover:bg-white/[0.35]'
                        }`}
                      >
                        {isActive ? (
                          autoPlayEnabled ? (
                            <span
                              key={`orbit-${activeIndex}-${autoPlayCycle}`}
                              data-paused={autoPlayPaused ? 'true' : 'false'}
                              style={
                                {
                                  '--carousel-duration': `${AUTO_ORBIT_MS}ms`
                                } as React.CSSProperties
                              }
                              className="carousel-progress-fill absolute inset-0 rounded-full bg-[#B07E49] dark:bg-[#D4A574]"
                            />
                          ) : (
                            <span className="absolute inset-0 rounded-full bg-[#B07E49] dark:bg-[#D4A574]" />
                          )
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => stepCircular(1)}
                aria-label="Rotate to next project"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 transition-all duration-150 hover:scale-105 hover:border-[#B07E49] hover:text-[#9A6B3B] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:bg-[#1A1714] dark:text-[#D9CFC4] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoPlayEnabled((prev) => !prev);
                  setAutoPlayCycle((prev) => prev + 1);
                }}
                aria-pressed={autoPlayEnabled}
                aria-label={autoPlayEnabled ? 'Pause auto-rotation' : 'Resume auto-rotation'}
                title={autoPlayEnabled ? 'Pause auto-rotation' : 'Resume auto-rotation'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition-all duration-150 hover:scale-105 hover:border-[#B07E49] hover:text-[#9A6B3B] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] dark:border-white/[0.1] dark:bg-[#1A1714] dark:text-[#B8ADA2] dark:hover:border-[#D4A574]/50 dark:hover:text-[#D4A574] cursor-pointer"
              >
                {autoPlayEnabled ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
                )}
              </button>
            </div>

            <p className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center text-xs text-stone-500 dark:text-[#A99D91]">
              <span
                data-testid="carousel-counter"
                className="shrink-0 whitespace-nowrap font-mono font-medium tabular-nums text-[#1C1917] dark:text-[#F5F0EA]"
              >
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(visibleProjects.length).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="sm:hidden">Flick, tap sides, or auto-orbit</span>
              <span className="hidden sm:inline">
                Flick to spin, click side cards, or hover to pause auto-orbit
              </span>
            </p>
          </div>
        ) : null}
      </div>

      {/* Also on GitHub: Open-Source & Full-Stack Codebases */}
      <div className="mx-auto mt-14 max-w-6xl px-6 lg:mt-16">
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

            {/* Quiet Editorial GitHub Proof Strip */}
            <dl
              aria-label="GitHub engineering snapshot"
              className="mt-6 grid grid-cols-1 gap-4 border-y border-stone-200/90 py-4 sm:grid-cols-3 sm:gap-6 dark:border-white/[0.08]"
            >
              <div>
                <dt className="text-xs text-stone-500 dark:text-[#A99D91]">
                  Public Repositories
                </dt>
                <dd className="mt-1 font-mono text-base font-semibold text-[#1C1917] tabular-nums dark:text-[#F5F0EA]">
                  {githubSummary
                    ? `${githubSummary.publicRepos} repos`
                    : `${PROJECTS.length + MORE_GITHUB_REPOS.length}+ repos`}
                  {githubSummary && githubSummary.totalStars > 0 ? (
                    <span className="ml-2 text-xs font-normal text-stone-500 dark:text-[#A99D91]">
                      · {githubSummary.totalStars} star{githubSummary.totalStars === 1 ? '' : 's'}
                    </span>
                  ) : null}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-stone-500 dark:text-[#A99D91]">
                  Primary Languages
                </dt>
                <dd className="mt-1 font-mono text-sm font-medium text-[#1C1917] dark:text-[#F5F0EA]">
                  {githubSummary && githubSummary.topLanguages.length > 0
                    ? githubSummary.topLanguages.join(' · ')
                    : 'TypeScript · JavaScript · React'}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-stone-500 dark:text-[#A99D91]">
                  {githubSummary?.lastPushedLabel ? 'Latest GitHub Push' : 'Live Deployments'}
                </dt>
                <dd className="mt-1 font-mono text-sm font-medium text-[#1C1917] tabular-nums dark:text-[#F5F0EA]">
                  {githubSummary?.lastPushedLabel
                    ? `${githubSummary.lastPushedLabel} · ${PROJECTS.length} live demos`
                    : `${PROJECTS.length} live demos on Vercel`}
                </dd>
              </div>
            </dl>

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
                  <div className="mt-4">
                    <TechLogoList
                      items={repo.stack}
                      size="sm"
                      layout="row"
                      focusable={false}
                      ariaLabel={`${repo.name} tech stack`}
                    />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
