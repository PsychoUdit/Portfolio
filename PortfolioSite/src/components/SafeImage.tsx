import React, { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  className?: string;
  imgClassName?: string;
}

export function SafeImage({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  className = '',
  imgClassName = 'h-full w-full object-cover'
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-zinc-100 p-6 text-center dark:bg-zinc-900 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-display text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {fallbackTitle}
        </span>
        {fallbackSubtitle ? (
          <span className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {fallbackSubtitle}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setHasError(true)}
        className={imgClassName}
      />
    </div>
  );
}
