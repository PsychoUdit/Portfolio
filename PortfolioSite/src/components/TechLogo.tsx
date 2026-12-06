import React from 'react';

export type TechLogoKey =
  | 'react'
  | 'nextjs'
  | 'typescript'
  | 'javascript'
  | 'tailwindcss'
  | 'html5css3'
  | 'css'
  | 'framermotion'
  | 'bootstrap'
  | 'nodejs'
  | 'express'
  | 'restapi'
  | 'supabase'
  | 'mongodb'
  | 'mysql'
  | 'java'
  | 'jdbc'
  | 'git'
  | 'github'
  | 'vercel'
  | 'vite'
  | 'firebase'
  | 'postman'
  | 'lenis'
  | 'generic';

const TECH_KEY_MAP: Record<string, TechLogoKey> = {
  react: 'react',
  'next.js': 'nextjs',
  nextjs: 'nextjs',
  typescript: 'typescript',
  javascript: 'javascript',
  'tailwind css': 'tailwindcss',
  tailwind: 'tailwindcss',
  'html5 & css3': 'html5css3',
  html5: 'html5css3',
  css: 'css',
  css3: 'css',
  'framer motion': 'framermotion',
  bootstrap: 'bootstrap',
  'node.js': 'nodejs',
  nodejs: 'nodejs',
  express: 'express',
  'rest api': 'restapi',
  'rest apis': 'restapi',
  supabase: 'supabase',
  mongodb: 'mongodb',
  mysql: 'mysql',
  java: 'java',
  jdbc: 'jdbc',
  git: 'git',
  github: 'github',
  vercel: 'vercel',
  vite: 'vite',
  'firebase auth': 'firebase',
  firebase: 'firebase',
  postman: 'postman',
  lenis: 'lenis'
};

export function resolveTechLogoKey(name: string): TechLogoKey {
  const normalized = name.trim().toLowerCase();
  return TECH_KEY_MAP[normalized] ?? 'generic';
}

interface TechLogoIconProps {
  name: string;
  className?: string;
}

export function TechLogoIcon({ name, className = 'h-5 w-5' }: TechLogoIconProps) {
  const key = resolveTechLogoKey(name);

  switch (key) {
    case 'react':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={`${className} text-[#087EA4] dark:text-[#61DAFB]`}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="10" ry="4.1" stroke="currentColor" strokeWidth="1.5" />
          <ellipse
            cx="12"
            cy="12"
            rx="10"
            ry="4.1"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(60 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="10"
            ry="4.1"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(120 12 12)"
          />
        </svg>
      );

    case 'nextjs':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={`${className} text-[#1C1917] dark:text-[#F5F0EA]`}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M8.5 16.5V8.2L17.4 19.3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 8.2V13.4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#3178C6" />
          <path
            d="M6.3 11.4H11.9V12.85H9.95V18.5H8.25V12.85H6.3V11.4Z"
            fill="#FFFFFF"
          />
          <path
            d="M13.2 16.45C13.75 16.95 14.55 17.25 15.35 17.25C16.25 17.25 16.72 16.85 16.72 16.32C16.72 15.72 16.22 15.48 15.1 15.15C13.72 14.74 12.85 14.18 12.85 12.92C12.85 11.72 13.85 10.85 15.45 10.85C16.52 10.85 17.35 11.15 17.95 11.62L17.22 12.88C16.72 12.48 16.1 12.25 15.4 12.25C14.75 12.25 14.4 12.52 14.4 12.92C14.4 13.4 14.88 13.62 15.95 13.95C17.42 14.38 18.28 14.95 18.28 16.25C18.28 17.65 17.15 18.62 15.35 18.62C14.12 18.62 13.05 18.22 12.35 17.58L13.2 16.45Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#F7DF1E" />
          <path
            d="M11.1 11.2V16.4C11.1 17.85 10.15 18.62 8.72 18.62C7.72 18.62 7.02 18.18 6.62 17.48L7.85 16.62C8.08 17.02 8.35 17.25 8.75 17.25C9.22 17.25 9.48 16.95 9.48 16.28V11.2H11.1Z"
            fill="#1C1917"
          />
          <path
            d="M13.5 16.45C14.05 16.95 14.85 17.25 15.65 17.25C16.52 17.25 17 16.85 17 16.32C17 15.72 16.5 15.48 15.38 15.15C14 14.74 13.15 14.18 13.15 12.92C13.15 11.72 14.15 10.85 15.72 10.85C16.8 10.85 17.62 11.15 18.22 11.62L17.5 12.88C17 12.48 16.38 12.25 15.68 12.25C15.05 12.25 14.7 12.52 14.7 12.92C14.7 13.4 15.18 13.62 16.22 13.95C17.7 14.38 18.55 14.95 18.55 16.25C18.55 17.65 17.42 18.62 15.62 18.62C14.4 18.62 13.32 18.22 12.62 17.58L13.5 16.45Z"
            fill="#1C1917"
          />
        </svg>
      );

    case 'tailwindcss':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`${className} text-[#0284C7] dark:text-[#38BDF8]`}
          aria-hidden="true"
        >
          <path d="M12 6C8.8 6 6.8 7.6 6 10.8C7.2 9.2 8.6 8.6 10.2 9C11.113 9.228 11.765 9.89 12.487 10.623C13.663 11.817 15.025 13.2 18 13.2C21.2 13.2 23.2 11.6 24 8.4C22.8 10 21.4 10.6 19.8 10.2C18.887 9.972 18.235 9.31 17.513 8.577C16.337 7.383 14.975 6 12 6ZM6 13.2C2.8 13.2 0.8 14.8 0 18C1.2 16.4 2.6 15.8 4.2 16.2C5.113 16.428 5.765 17.09 6.487 17.823C7.663 19.017 9.025 20.4 12 20.4C15.2 20.4 17.2 18.8 18 15.6C16.8 17.2 15.4 17.8 13.8 17.4C12.887 17.172 12.235 16.51 11.513 15.777C10.337 14.583 8.975 13.2 6 13.2Z" />
        </svg>
      );

    case 'html5css3':
      return (
        <svg viewBox="0 0 28 24" fill="none" className={className} aria-hidden="true">
          {/* HTML5 Shield */}
          <path d="M2 3H13.2L12.15 18.8L7.6 20.4L3.05 18.8L2 3Z" fill="#E34F26" />
          <path d="M7.6 4.3V19.05L11.2 17.8L12 4.3H7.6Z" fill="#EF652A" />
          <path
            d="M4.8 7H10.5L10.35 8.8H6.6L6.72 10.6H10.2L9.85 15.2L7.6 16L5.35 15.2L5.2 13.1H6.95L7.02 14.1L7.6 14.3L8.2 14.1L8.3 12.3H5.1L4.8 7Z"
            fill="#FFFFFF"
          />
          {/* CSS3 Shield */}
          <path d="M14.8 3H26L24.95 18.8L20.4 20.4L15.85 18.8L14.8 3Z" fill="#1572B6" />
          <path d="M20.4 4.3V19.05L24 17.8L24.8 4.3H20.4Z" fill="#33A9DC" />
          <path
            d="M17.5 7H23.3L23.12 8.8H19.4L19.55 10.5H23L22.65 15.2L20.4 16L18.15 15.2L18 13.2H19.75L19.82 14.1L20.4 14.3L21 14.1L21.1 12.2H17.95L17.8 10.5H20.4L17.65 8.8L17.5 7Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'css':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 2.5H20L18.55 19.2L12 21.5L5.45 19.2L4 2.5Z" fill="#1572B6" />
          <path d="M12 4.1V19.8L17.25 18L18.45 4.1H12Z" fill="#33A9DC" />
          <path
            d="M7.3 7H16.7L16.45 9.2H9.8L10 11.4H16.25L15.7 16.9L12 18.1L8.3 16.9L8.05 14H10.3L10.42 15.4L12 15.9L13.6 15.4L13.78 13.5H8.05L7.3 7Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'framermotion':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path d="M4.5 3H19.5V9H12L4.5 3Z" fill="#0055FF" />
          <path d="M4.5 9H12L19.5 15H4.5V9Z" fill="#BB4B96" />
          <path d="M4.5 15H12V21L4.5 15Z" fill="#E94DFF" />
        </svg>
      );

    case 'bootstrap':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="#7952B3" />
          <path
            d="M8.7 6.8H13.1C14.95 6.8 16.1 7.75 16.1 9.25C16.1 10.3 15.45 11.05 14.45 11.38V11.45C15.75 11.72 16.55 12.62 16.55 13.95C16.55 15.75 15.18 16.9 13.1 16.9H8.7V6.8ZM10.75 10.9H12.7C13.6 10.9 14.12 10.45 14.12 9.68C14.12 8.95 13.6 8.5 12.7 8.5H10.75V10.9ZM10.75 15.2H12.9C13.95 15.2 14.52 14.7 14.52 13.8C14.52 12.92 13.92 12.45 12.88 12.45H10.75V15.2Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2L20.66 7V17L12 22L3.34 17V7L12 2Z"
            fill="#5FA04E"
          />
          <path
            d="M12 5.2L17.9 8.6V15.4L12 18.8L6.1 15.4V8.6L12 5.2Z"
            stroke="#FFFFFF"
            strokeOpacity="0.9"
            strokeWidth="1.4"
          />
          <path
            d="M9.7 14.5V9.5L14.3 14.5V9.5"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'express':
      return (
        <svg
          viewBox="0 0 28 24"
          fill="none"
          className={`${className} text-[#1C1917] dark:text-[#F5F0EA]`}
          aria-hidden="true"
        >
          <path
            d="M3.5 13H12.5C12.5 9.8 10.6 7.8 8 7.8C5.3 7.8 3.4 9.9 3.4 12.9C3.4 15.9 5.3 18 8.2 18C10.1 18 11.4 17.2 12.2 15.9"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.8 8.2L24.2 17.8M24.2 8.2L15.8 17.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'restapi':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={`${className} text-[#9A6B3B] dark:text-[#D4A574]`}
          aria-hidden="true"
        >
          <path
            d="M8 5C6.4 5 5.8 5.8 5.8 7.2V9.8C5.8 10.9 5.1 11.7 4 12C5.1 12.3 5.8 13.1 5.8 14.2V16.8C5.8 18.2 6.4 19 8 19"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16 5C17.6 5 18.2 5.8 18.2 7.2V9.8C18.2 10.9 18.9 11.7 20 12C18.9 12.3 18.2 13.1 18.2 14.2V16.8C18.2 18.2 17.6 19 16 19"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M9.6 10.3H14.4M12.6 8.5L14.4 10.3L12.6 12.1M14.4 13.7H9.6M11.4 11.9L9.6 13.7L11.4 15.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'supabase':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M13.55 21.1C13 21.8 11.88 21.42 11.86 20.52L11.65 13.2H19.48C20.58 13.2 21.2 14.48 20.5 15.35L13.55 21.1Z"
            fill="#249361"
          />
          <path
            d="M10.45 2.9C11 2.2 12.12 2.58 12.14 3.48L12.35 10.8H4.52C3.42 10.8 2.8 9.52 3.5 8.65L10.45 2.9Z"
            fill="#3ECF8E"
          />
        </svg>
      );

    case 'mongodb':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12.1 2.2C12.1 2.2 17.4 7.4 17.4 13.2C17.4 17.1 14.8 19.5 12.5 20.5L12 22L11.5 20.5C9.2 19.5 6.6 17.1 6.6 13.2C6.6 7.4 11.9 2.2 12.1 2.2Z"
            fill="#47A248"
          />
          <path
            d="M12 2.4V20.5C14.7 19.4 17.4 17 17.4 13.2C17.4 7.5 12.2 2.6 12 2.4Z"
            fill="#3F9142"
          />
          <path d="M12 10V21.8" stroke="#E8F5E9" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      );

    case 'mysql':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="6.2" rx="7.5" ry="3.2" fill="#00758F" />
          <path
            d="M4.5 6.2V17.8C4.5 19.57 7.86 21 12 21C16.14 21 19.5 19.57 19.5 17.8V6.2"
            stroke="#00758F"
            strokeWidth="1.75"
          />
          <path
            d="M4.5 12C4.5 13.77 7.86 15.2 12 15.2C16.14 15.2 19.5 13.77 19.5 12"
            stroke="#F29111"
            strokeWidth="1.75"
          />
          <circle cx="15.4" cy="6.2" r="1" fill="#F29111" />
        </svg>
      );

    case 'java':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M10.8 4.2C9.4 5.5 11.9 6.6 10.6 8.3M14.1 3.4C12.7 5 15.2 6.2 13.7 8.1"
            stroke="#EA2D2E"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
          <path
            d="M6.2 10.8H16.2V14.3C16.2 16.5 14.3 18.2 11.2 18.2C8.1 18.2 6.2 16.5 6.2 14.3V10.8Z"
            stroke="#5382A1"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M16.2 11.6H17.8C19 11.6 19.8 12.3 19.8 13.4C19.8 14.5 19 15.2 17.8 15.2H16.2"
            stroke="#5382A1"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M5.2 20.4C8.4 21.4 14.5 21.4 18.4 20.1"
            stroke="#EA2D2E"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'jdbc':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="16.5" cy="7" rx="4.5" ry="2.2" stroke="#5382A1" strokeWidth="1.6" />
          <path
            d="M12 7V16.8C12 18 14 19 16.5 19C19 19 21 18 21 16.8V7"
            stroke="#5382A1"
            strokeWidth="1.6"
          />
          <path
            d="M12 12C12 13.2 14 14.2 16.5 14.2C19 14.2 21 13.2 21 12"
            stroke="#5382A1"
            strokeWidth="1.4"
          />
          <rect x="2.8" y="8.5" width="5.2" height="7" rx="1.4" stroke="#F89820" strokeWidth="1.6" />
          <path d="M8 12H12" stroke="#F89820" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'git':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="12"
            y="1.8"
            width="14.4"
            height="14.4"
            rx="2.2"
            transform="rotate(45 12 1.8)"
            fill="#F05032"
          />
          <path
            d="M9.6 7.4L14.4 12.2M12 9.8V16.2"
            stroke="#FFFFFF"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <circle cx="12" cy="9.8" r="1.5" fill="#FFFFFF" />
          <circle cx="14.7" cy="12.5" r="1.5" fill="#FFFFFF" />
          <circle cx="12" cy="16.3" r="1.5" fill="#FFFFFF" />
        </svg>
      );

    case 'github':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`${className} text-[#1C1917] dark:text-[#F5F0EA]`}
          aria-hidden="true"
        >
          <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
        </svg>
      );

    case 'vercel':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`${className} text-[#1C1917] dark:text-[#F5F0EA]`}
          aria-hidden="true"
        >
          <path d="M12 3.5L22 20.5H2L12 3.5Z" />
        </svg>
      );

    case 'vite':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M21 4.5L12.5 20.2C12.28 20.6 11.72 20.6 11.5 20.2L3 4.5L12 6.6L21 4.5Z" fill="#646CFF" />
          <path d="M15.8 3.2L9.9 11.2H13L11.4 17.5L17.4 9.2H14.1L15.8 3.2Z" fill="#FFD62E" />
        </svg>
      );

    case 'firebase':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5.2 17.4L7.4 3.6C7.52 2.9 8.48 2.76 8.8 3.4L11.4 8.5L5.2 17.4Z" fill="#FFA000" />
          <path d="M5.2 17.4L13.1 9.5L15.2 5.4C15.5 4.82 16.34 4.86 16.58 5.48L18.8 17.4L12 21.3L5.2 17.4Z" fill="#FFCA28" />
          <path d="M5.2 17.4L12 21.3L18.8 17.4L15.8 12.1L5.2 17.4Z" fill="#F57C00" fillOpacity="0.45" />
        </svg>
      );

    case 'postman':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#FF6C37" />
          <path
            d="M7.5 14.8L14.8 7.5C15.9 6.4 17.3 7.8 16.2 8.9L11.4 13.7L14.5 14.7L12.7 16.5L9.2 15.4L7.5 14.8Z"
            fill="#FFFFFF"
          />
          <circle cx="14.5" cy="9.5" r="1.2" fill="#FF6C37" />
        </svg>
      );

    case 'lenis':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#FF98A2" />
          <path
            d="M8.5 7V15.5C8.5 16.3 9.1 17 10 17H16"
            stroke="#1C1917"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    default:
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={`${className} text-[#9A6B3B] dark:text-[#D4A574]`}
          aria-hidden="true"
        >
          <path
            d="M8 7L3 12L8 17M16 7L21 12L16 17M14 5L10 19"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

interface TechLogoListProps {
  items: ReadonlyArray<string>;
  size?: 'sm' | 'md' | 'lg';
  layout?: 'row' | 'grid';
  ariaLabel?: string;
  focusable?: boolean;
  staggerEntrance?: boolean;
  staggerBaseDelayMs?: number;
}

export function TechLogoList({
  items,
  size = 'sm',
  layout = 'row',
  ariaLabel = 'Technologies used',
  focusable = true,
  staggerEntrance = false,
  staggerBaseDelayMs = 80
}: TechLogoListProps) {
  const iconSizeClass =
    size === 'lg' ? 'h-7 w-7' : size === 'md' ? 'h-6 w-6' : 'h-5 w-5';

  const containerClass =
    layout === 'grid'
      ? items.length === 6
        ? 'grid grid-cols-3 gap-3'
        : 'grid grid-cols-4 gap-3'
      : 'flex flex-wrap items-center gap-2.5';

  return (
    <ul aria-label={ariaLabel} className={containerClass}>
      {items.map((tech, index) => {
        const tooltipAlignClass =
          layout === 'row' && index === 0
            ? 'left-0'
            : 'left-1/2 -translate-x-1/2';

        return (
          <li
            key={tech}
            style={
              staggerEntrance
                ? ({
                    '--logo-delay': `${staggerBaseDelayMs + index * 55}ms`
                  } as React.CSSProperties)
                : undefined
            }
            className={`${layout === 'grid' ? 'flex justify-center' : 'inline-flex'} ${
              staggerEntrance ? 'tech-logo-pop' : ''
            }`}
          >
            <span
              role="img"
              aria-label={tech}
              title={tech}
              tabIndex={focusable ? 0 : undefined}
              className={`group/logo relative inline-flex items-center justify-center rounded-xl transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-1.5 hover:scale-110 hover:-rotate-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A574] ${
                layout === 'grid'
                  ? 'h-12 w-12 hover:bg-stone-100/90 dark:hover:bg-white/[0.07]'
                  : size === 'md'
                    ? 'h-9 w-9 hover:bg-stone-100/90 dark:hover:bg-white/[0.07]'
                    : 'h-8 w-8 hover:bg-stone-100/90 dark:hover:bg-white/[0.07]'
              }`}
            >
              <TechLogoIcon name={tech} className={iconSizeClass} />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -top-9 ${tooltipAlignClass} z-20 rounded-md bg-[#1C1917] px-2 py-1 font-mono text-[11px] font-medium text-[#FAF8F5] opacity-0 shadow-sm transition-all duration-150 group-hover/logo:-translate-y-0.5 group-hover/logo:opacity-100 group-focus-visible/logo:opacity-100 dark:bg-[#F5F0EA] dark:text-[#14110E] whitespace-nowrap`}
              >
                {tech}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
