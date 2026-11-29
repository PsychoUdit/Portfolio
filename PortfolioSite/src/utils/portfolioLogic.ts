import type { ProjectCategory, ProjectItem } from '../data/portfolioData';

export type ContactTopic =
  | 'Business Website'
  | 'Web App / MVP'
  | 'Freelance Help'
  | 'Full-Time / Role';

export const CONTACT_TOPICS: ContactTopic[] = [
  'Business Website',
  'Web App / MVP',
  'Freelance Help',
  'Full-Time / Role'
];

export interface ContactFormInput {
  name: string;
  email: string;
  topic: ContactTopic | null;
  message: string;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  message?: string;
}

export interface ContactValidationResult {
  isValid: boolean;
  errors: ContactValidationErrors;
}

export interface SentMessageRecord {
  id: string;
  name: string;
  email: string;
  topic: ContactTopic | null;
  message: string;
  sentAt: string;
}

export function filterProjectsByCategory(
  projects: ProjectItem[],
  category: ProjectCategory
): ProjectItem[] {
  if (category === 'all') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: ContactValidationErrors = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name.';
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please write a short message (at least 10 characters).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function buildMailtoLink(toEmail: string, input: ContactFormInput): string {
  const topicText = input.topic ? `${input.topic} — ` : '';
  const subject = `${topicText}Message from ${input.name.trim()}`;
  const bodyLines = [
    'Hi Udit,',
    '',
    input.message.trim(),
    '',
    `From: ${input.name.trim()} (${input.email.trim()})`
  ];
  if (input.topic) {
    bodyLines.push(`Topic: ${input.topic}`);
  }

  return `mailto:${encodeURIComponent(toEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

export function createSentMessageRecord(
  input: ContactFormInput,
  nowIso: string
): SentMessageRecord {
  const hash = Math.abs(
    Array.from(`${nowIso}-${input.email}-${input.name}`).reduce(
      (acc, char) => (acc * 31 + char.charCodeAt(0)) | 0,
      11
    )
  )
    .toString(36)
    .slice(0, 6)
    .toUpperCase();

  return {
    id: `MSG-${hash}`,
    name: input.name.trim(),
    email: input.email.trim(),
    topic: input.topic,
    message: input.message.trim(),
    sentAt: nowIso
  };
}

export function parseSentMessages(raw: string | null): SentMessageRecord[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (entry): entry is SentMessageRecord =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof entry.id === 'string' &&
        typeof entry.name === 'string' &&
        typeof entry.email === 'string' &&
        typeof entry.message === 'string' &&
        typeof entry.sentAt === 'string'
    );
  } catch {
    return [];
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export interface StickyHorizontalScrollParams {
  outerTopInViewport: number;
  stickyTopOffset: number;
  pinDistance: number;
  maxHorizontalScroll: number;
}

export function computeStickyHorizontalScroll({
  outerTopInViewport,
  stickyTopOffset,
  pinDistance,
  maxHorizontalScroll
}: StickyHorizontalScrollParams): { progress: number; targetScrollLeft: number } {
  if (pinDistance <= 0 || maxHorizontalScroll <= 0) {
    return { progress: 0, targetScrollLeft: 0 };
  }

  const scrolledIntoPin = stickyTopOffset - outerTopInViewport;
  const progress = clamp(scrolledIntoPin / pinDistance, 0, 1);
  return {
    progress,
    targetScrollLeft: progress * maxHorizontalScroll
  };
}

export interface WindowScrollFromTrackParams {
  currentWindowScrollY: number;
  outerTopInViewport: number;
  stickyTopOffset: number;
  pinDistance: number;
  scrollLeft: number;
  maxHorizontalScroll: number;
}

export function computeWindowScrollForHorizontalTrack({
  currentWindowScrollY,
  outerTopInViewport,
  stickyTopOffset,
  pinDistance,
  scrollLeft,
  maxHorizontalScroll
}: WindowScrollFromTrackParams): { progress: number; targetWindowScrollY: number } {
  const outerPageTop = currentWindowScrollY + outerTopInViewport;
  const pinStartScrollY = outerPageTop - stickyTopOffset;

  if (pinDistance <= 0 || maxHorizontalScroll <= 0) {
    return {
      progress: 0,
      targetWindowScrollY: Math.max(0, pinStartScrollY)
    };
  }

  const progress = clamp(scrollLeft / maxHorizontalScroll, 0, 1);
  return {
    progress,
    targetWindowScrollY: Math.max(0, pinStartScrollY + progress * pinDistance)
  };
}

export interface CardMotionState {
  scale: number;
  opacity: number;
  parallaxX: number;
}

export function computeTrackFocusX(
  viewportLeft: number,
  viewportWidth: number,
  _progress: number
): number {
  return viewportLeft + viewportWidth * 0.5;
}

export function computeCardMotion(
  cardCenterX: number,
  focusX: number,
  viewportWidth: number
): CardMotionState {
  if (viewportWidth <= 0) {
    return { scale: 1, opacity: 1, parallaxX: 0 };
  }

  const spread = Math.max(viewportWidth * 0.65, 240);
  const norm = clamp((cardCenterX - focusX) / spread, -1, 1);
  const absNorm = Math.abs(norm);

  return {
    scale: Number((1 - absNorm * 0.045).toFixed(4)),
    opacity: Number((1 - absNorm * 0.22).toFixed(4)),
    parallaxX: Number((norm * -14).toFixed(2))
  };
}

export function computePageScrollProgress(
  scrollY: number,
  scrollHeight: number,
  viewportHeight: number
): number {
  const maxScroll = scrollHeight - viewportHeight;
  if (maxScroll <= 0) {
    return 0;
  }
  return clamp(scrollY / maxScroll, 0, 1);
}

export function computeEasedHorizontalProgress(
  rawProgress: number,
  edgeDwell = 0.07
): number {
  const clamped = clamp(rawProgress, 0, 1);
  const safeDwell = clamp(edgeDwell, 0, 0.25);
  const span = 1 - safeDwell * 2;
  if (span <= 0) {
    return clamped;
  }
  if (clamped <= safeDwell) {
    return 0;
  }
  if (clamped >= 1 - safeDwell) {
    return 1;
  }

  const normalized = (clamped - safeDwell) / span;
  // Blend linear (65%) with smoothstep (35%) for cushioned entry/exit without sluggish mid-track feel
  const smoothstep = normalized * normalized * (3 - 2 * normalized);
  return clamp(normalized * 0.65 + smoothstep * 0.35, 0, 1);
}

export interface SectionAnchorOffset {
  id: string;
  top: number;
}

export function resolveActiveSectionId(
  sections: ReadonlyArray<SectionAnchorOffset>,
  activationOffset: number
): string {
  if (sections.length === 0) {
    return '';
  }

  let activeId = sections[0].id;
  for (const section of sections) {
    if (section.top <= activationOffset) {
      activeId = section.id;
    } else {
      break;
    }
  }
  return activeId;
}

export interface CategorySwitchScrollParams {
  currentWindowScrollY: number;
  outerTopInViewport: number;
  stickyTopOffset: number;
}

/**
 * When the user is scrolled partway through the sticky horizontal pin
 * (`outerTopInViewport < stickyTopOffset`), switching filter categories can
 * shrink the outer pin wrapper height and jolt the viewport down past the
 * section. Returning the exact pin start Y lets the caller align scroll
 * instantaneously with 0px visual shift before the wrapper resizes.
 */
export function computeCategorySwitchScrollTarget({
  currentWindowScrollY,
  outerTopInViewport,
  stickyTopOffset
}: CategorySwitchScrollParams): number | null {
  if (outerTopInViewport >= stickyTopOffset - 1) {
    return null;
  }
  const outerPageTop = currentWindowScrollY + outerTopInViewport;
  return Math.max(0, Math.round(outerPageTop - stickyTopOffset));
}




