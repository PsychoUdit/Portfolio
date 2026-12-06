import React, { useEffect, useRef, useState } from 'react';

interface SectionBreakProps {
  index: string;
  label: string;
  className?: string;
}

export function SectionBreak({ index, label, className = '' }: SectionBreakProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`mx-auto max-w-6xl px-6 pt-10 pb-1 sm:pt-14 sm:pb-2 ${className}`}
    >
      <div className="flex items-center gap-4 sm:gap-5">
        <div
          data-visible={visible ? 'true' : 'false'}
          data-variant="slide-right"
          className="reveal-item flex shrink-0 items-center gap-2.5 text-xs tracking-[0.14em] uppercase"
        >
          <span className="font-mono font-medium tabular-nums text-[#9A6B3B] dark:text-[#D4A574]">
            {index}
          </span>
          <span className="text-stone-300 dark:text-white/20">·</span>
          <span className="font-medium text-stone-500 dark:text-[#A99D91]">
            {label}
          </span>
        </div>

        <div className="relative h-px flex-1 overflow-hidden bg-stone-200/90 dark:bg-white/[0.08]">
          <div
            data-visible={visible ? 'true' : 'false'}
            className="section-break-rule absolute inset-0 bg-gradient-to-r from-[#B07E49]/75 via-[#B07E49]/25 to-transparent dark:from-[#D4A574]/70 dark:via-[#D4A574]/22 dark:to-transparent"
          />
          <div
            data-visible={visible ? 'true' : 'false'}
            className="section-break-shimmer pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-transparent via-[#D4A574] to-transparent dark:via-[#F3D2AA]"
          />
        </div>

        <span
          data-visible={visible ? 'true' : 'false'}
          className={`section-break-diamond h-1.5 w-1.5 shrink-0 ${
            visible
              ? 'bg-[#B07E49]/75 dark:bg-[#D4A574]/75'
              : 'bg-stone-300 dark:bg-white/20'
          }`}
        />
      </div>
    </div>
  );
}
