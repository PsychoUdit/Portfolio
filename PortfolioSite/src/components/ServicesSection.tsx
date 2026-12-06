import React, { useRef } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { SERVICES, type ServiceOffering } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

interface ServicesSectionProps {
  onInquireService: (service: ServiceOffering) => void;
}

function ServiceCard({
  service,
  onInquireService
}: {
  service: ServiceOffering;
  onInquireService: (service: ServiceOffering) => void;
}) {
  const spotlightRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || !spotlightRef.current) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    spotlightRef.current.style.opacity = '1';
    spotlightRef.current.style.background = `radial-gradient(240px circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(212, 165, 116, 0.14), transparent 70%)`;
  };

  const handlePointerLeave = () => {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-stone-200 bg-white p-7 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#B07E49]/45 hover:shadow-[0_18px_40px_-24px_rgba(28,25,23,0.28)] dark:border-white/[0.08] dark:bg-[#1A1714] dark:hover:border-[#D4A574]/40 dark:hover:shadow-[0_22px_48px_-24px_rgba(0,0,0,0.72)]"
    >
      {/* Animated top golden accent bar on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#B07E49] via-[#D4A574] to-transparent transition-transform duration-500 ease-out group-hover:scale-x-100 dark:from-[#D4A574] dark:via-[#E8C297]"
      />

      {/* Cursor-following warm radial spotlight */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />

      <div className="relative">
        <span className="inline-block font-mono text-xs font-medium text-[#9A6B3B] tabular-nums transition-transform duration-300 group-hover:translate-x-0.5 dark:text-[#D4A574]">
          {service.index}
        </span>
        <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F0EA]">
          {service.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-[#C5BBB0]">
          {service.description}
        </p>
      </div>

      <div className="relative mt-6 border-t border-stone-200/80 pt-4 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={() => onInquireService(service)}
          aria-label={`${service.ctaLabel} — ${service.title}`}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#9A6B3B] transition-colors duration-150 hover:text-[#7E542B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A574] dark:text-[#D4A574] dark:hover:text-[#E5BC90] whitespace-nowrap cursor-pointer"
        >
          <span>{service.ctaLabel}</span>
          <ArrowDownRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 group-hover:translate-y-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}

export function ServicesSection({ onInquireService }: ServicesSectionProps) {
  return (
    <section id="services" className="pt-6 pb-20 lg:pt-8 lg:pb-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealOnScroll variant="clip-reveal" className="max-w-xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl dark:text-[#F5F0EA]">
            What I Can Build For You
          </h2>
          <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-[#B8ADA2]">
            Straightforward websites and practical web apps built to solve real problems for your customers and team.
          </p>
        </RevealOnScroll>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SERVICES.map((service, index) => (
            <RevealOnScroll
              key={service.id}
              variant="flip-up"
              delayMs={index * 105}
              className="h-full"
            >
              <ServiceCard service={service} onInquireService={onInquireService} />
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
