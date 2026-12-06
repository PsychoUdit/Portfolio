import type {
  ExperienceItem,
  ProjectCategory,
  ProjectItem,
  SkillGroup
} from '../data/portfolioData';

export type ContactTopic =
  | 'Business Website'
  | 'Web App / MVP'
  | 'Booking / QR / Queue Tool'
  | 'Freelance Help'
  | 'Full-Time / Role';

export const CONTACT_TOPICS: ContactTopic[] = [
  'Business Website',
  'Web App / MVP',
  'Booking / QR / Queue Tool',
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

export type DeliveryStatus = 'sent' | 'fallback';

export interface SentMessageRecord {
  id: string;
  name: string;
  email: string;
  topic: ContactTopic | null;
  message: string;
  sentAt: string;
  deliveryStatus?: DeliveryStatus;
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

export function buildWhatsAppLink(
  phoneDigits: string,
  payload?: string | ContactFormInput
): string {
  const cleanDigits = phoneDigits.replace(/\D/g, '');
  let text = '';

  if (typeof payload === 'string') {
    text = payload.trim();
  } else if (payload) {
    const lines = ['Hi Udit,'];
    if (payload.topic) {
      lines.push(`Topic: ${payload.topic}`);
    }
    if (payload.message.trim()) {
      lines.push('', payload.message.trim());
    }
    if (payload.name.trim()) {
      const emailPart = payload.email.trim() ? ` (${payload.email.trim()})` : '';
      lines.push('', `— ${payload.name.trim()}${emailPart}`);
    }
    text = lines.join('\n');
  }

  return text
    ? `https://wa.me/${cleanDigits}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${cleanDigits}`;
}

export function resolveContactEndpoint(email: string, customEndpoint?: string): string {
  const trimmed = customEndpoint?.trim();
  if (trimmed) {
    return trimmed;
  }
  return `https://formsubmit.co/ajax/${encodeURIComponent(email.trim())}`;
}

export function buildContactPayload(input: ContactFormInput): Record<string, string> {
  const topicLabel = input.topic ?? 'General Inquiry';
  return {
    name: input.name.trim(),
    email: input.email.trim(),
    topic: topicLabel,
    message: input.message.trim(),
    _subject: `${topicLabel} — Portfolio Inquiry from ${input.name.trim()}`,
    _replyto: input.email.trim(),
    _template: 'table',
    _captcha: 'false'
  };
}

export function createSentMessageRecord(
  input: ContactFormInput,
  nowIso: string,
  deliveryStatus: DeliveryStatus = 'sent'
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
    sentAt: nowIso,
    deliveryStatus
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

export function getFeaturedProjects(
  projects: ReadonlyArray<ProjectItem>,
  limit = 3
): ProjectItem[] {
  const flagged = projects.filter((project) => project.featured);
  if (flagged.length >= limit) {
    return flagged.slice(0, limit);
  }
  const seen = new Set(flagged.map((p) => p.id));
  const remainder = projects.filter((p) => !seen.has(p.id));
  return [...flagged, ...remainder].slice(0, limit);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface ResumeDocumentInput {
  name: string;
  subtitle: string;
  location: string;
  email: string;
  phoneDisplay: string;
  githubUrl: string;
  linkedinUrl: string;
  summary: string;
  featuredProjects: ReadonlyArray<ProjectItem>;
  skills: ReadonlyArray<SkillGroup>;
  experience: ReadonlyArray<ExperienceItem>;
}

/**
 * Generates a self-contained, ATS-clean, print-ready HTML resume document
 * that recruiters can save locally or print directly to PDF.
 */
export function buildResumeHtml(input: ResumeDocumentInput): string {
  const projectsHtml = input.featuredProjects
    .map(
      (project) => `
      <div class="item">
        <div class="item-head">
          <strong>${escapeHtml(project.title)}</strong>
          <span>${escapeHtml(project.year)}</span>
        </div>
        <div class="meta">
          ${escapeHtml(project.technologies.join(' · '))}
          &nbsp;|&nbsp;
          <a href="${escapeHtml(project.liveLink)}">Live Demo</a>
          &nbsp;·&nbsp;
          <a href="${escapeHtml(project.codeLink)}">GitHub</a>
        </div>
        <p>${escapeHtml(project.description)}</p>
        <ul>
          ${project.howItWorks
            .slice(0, 2)
            .map((point) => `<li>${escapeHtml(point)}</li>`)
            .join('')}
        </ul>
      </div>`
    )
    .join('');

  const skillsHtml = input.skills
    .map(
      (group) =>
        `<p class="skill-row"><strong>${escapeHtml(group.title)}:</strong> ${escapeHtml(group.items.join(', '))}</p>`
    )
    .join('');

  const experienceHtml = input.experience
    .map(
      (entry) => `
      <div class="item">
        <div class="item-head">
          <strong>${escapeHtml(entry.title)} — ${escapeHtml(entry.organization)}</strong>
          <span>${escapeHtml(entry.period)}</span>
        </div>
        <p>${escapeHtml(entry.description)}</p>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(input.name)} — Resume</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1c1917; background: #fff; line-height: 1.5; max-width: 820px; margin: 0 auto; padding: 36px 40px; }
    header { border-bottom: 1.5px solid #d6d3d1; padding-bottom: 16px; margin-bottom: 20px; }
    h1 { font-size: 26px; letter-spacing: -0.02em; }
    .subtitle { font-size: 14px; color: #78552b; font-weight: 600; margin-top: 2px; }
    .contact { font-size: 12.5px; color: #57534e; margin-top: 8px; display: flex; flex-wrap: wrap; gap: 6px 14px; }
    .contact a { color: #1c1917; text-decoration: none; border-bottom: 1px solid #d6d3d1; }
    section { margin-bottom: 18px; }
    h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: #78552b; border-bottom: 1px solid #e7e5e4; padding-bottom: 4px; margin-bottom: 10px; }
    p { font-size: 13px; color: #292524; }
    .skill-row { margin-bottom: 4px; }
    .item { margin-bottom: 12px; }
    .item-head { display: flex; justify-content: space-between; gap: 12px; font-size: 13.5px; }
    .item-head span { font-size: 12px; color: #57534e; white-space: nowrap; }
    .meta { font-size: 12px; color: #57534e; margin: 2px 0 4px; }
    .meta a { color: #78552b; text-decoration: none; }
    ul { margin: 4px 0 0 18px; font-size: 12.5px; color: #44403c; }
    li { margin-bottom: 2px; }
    @media print { body { padding: 18px 24px; } }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(input.name)}</h1>
    <div class="subtitle">${escapeHtml(input.subtitle)}</div>
    <div class="contact">
      <span>${escapeHtml(input.location)}</span>
      <a href="mailto:${escapeHtml(input.email)}">${escapeHtml(input.email)}</a>
      <span>${escapeHtml(input.phoneDisplay)}</span>
      <a href="${escapeHtml(input.githubUrl)}">GitHub</a>
      <a href="${escapeHtml(input.linkedinUrl)}">LinkedIn</a>
    </div>
  </header>
  <section>
    <h2>Summary</h2>
    <p>${escapeHtml(input.summary)}</p>
  </section>
  <section>
    <h2>Technical Skills</h2>
    ${skillsHtml}
  </section>
  <section>
    <h2>Featured Projects</h2>
    ${projectsHtml}
  </section>
  <section>
    <h2>Experience &amp; Education</h2>
    ${experienceHtml}
  </section>
</body>
</html>`;
}

export function getAdjacentProjectIndex(
  currentIndex: number,
  total: number,
  delta: -1 | 1
): number {
  if (total <= 0) {
    return -1;
  }
  const safeCurrent = ((currentIndex % total) + total) % total;
  return (safeCurrent + delta + total) % total;
}

export interface GitHubUserPayload {
  public_repos?: number;
  followers?: number;
  updated_at?: string;
}

export interface GitHubRepoPayload {
  language?: string | null;
  stargazers_count?: number;
  pushed_at?: string | null;
  fork?: boolean;
}

export interface GitHubActivitySummary {
  publicRepos: number;
  totalStars: number;
  topLanguages: string[];
  lastPushedLabel: string | null;
}

export function summarizeGitHubActivity(
  user: GitHubUserPayload,
  repos: ReadonlyArray<GitHubRepoPayload>
): GitHubActivitySummary {
  const ownRepos = repos.filter((repo) => !repo.fork);
  const publicRepos =
    typeof user.public_repos === 'number' && user.public_repos >= 0
      ? user.public_repos
      : ownRepos.length;

  let totalStars = 0;
  const languageCounts = new Map<string, number>();
  let latestPushMs = 0;

  for (const repo of ownRepos) {
    if (typeof repo.stargazers_count === 'number' && repo.stargazers_count > 0) {
      totalStars += repo.stargazers_count;
    }
    if (typeof repo.language === 'string' && repo.language.trim()) {
      const lang = repo.language.trim();
      languageCounts.set(lang, (languageCounts.get(lang) ?? 0) + 1);
    }
    if (typeof repo.pushed_at === 'string') {
      const ms = Date.parse(repo.pushed_at);
      if (!Number.isNaN(ms) && ms > latestPushMs) {
        latestPushMs = ms;
      }
    }
  }

  const topLanguages = Array.from(languageCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3)
    .map(([lang]) => lang);

  let lastPushedLabel: string | null = null;
  if (latestPushMs > 0) {
    lastPushedLabel = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(new Date(latestPushMs));
  }

  return {
    publicRepos,
    totalStars,
    topLanguages,
    lastPushedLabel
  };
}

export function normalizeCircularIndex(index: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return ((Math.round(index) % total) + total) % total;
}

/**
 * Computes the signed shortest circular offset of `itemIndex` relative to a
 * continuous `virtualPos` around a ring of length `total`, in the half-open
 * range (-total / 2, total / 2].
 */
export function computeCircularOffset(
  itemIndex: number,
  virtualPos: number,
  total: number
): number {
  if (total <= 1) {
    return 0;
  }
  let diff = ((itemIndex - virtualPos) % total + total) % total;
  if (diff > total / 2) {
    diff -= total;
  }
  return Math.abs(diff) < 1e-9 ? 0 : diff;
}

/**
 * Computes the shortest signed integer step delta to travel from `fromIndex`
 * to `toIndex` around a circular ring of length `total`.
 */
export function computeShortestCircularDelta(
  fromIndex: number,
  toIndex: number,
  total: number
): number {
  if (total <= 1) {
    return 0;
  }
  const from = normalizeCircularIndex(fromIndex, total);
  const to = normalizeCircularIndex(toIndex, total);
  let delta = ((to - from) % total + total) % total;
  if (delta > total / 2) {
    delta -= total;
  }
  return delta;
}

export interface CircularCardLayoutParams {
  itemIndex: number;
  virtualPos: number;
  total: number;
  spacing: number;
  velocity?: number;
}

export interface CircularCardLayout {
  offset: number;
  translateX: number;
  translateY: number;
  scale: number;
  rotateY: number;
  rotateZ: number;
  opacity: number;
  blurPx: number;
  brightness: number;
  zIndex: number;
  isInteractive: boolean;
  isActive: boolean;
}

export interface CarouselSpringState {
  position: number;
  velocity: number;
  settled: boolean;
}

export interface CarouselSpringParams {
  position: number;
  velocity: number;
  target: number;
  dt: number;
  stiffness?: number;
  damping?: number;
}

/**
 * Semi-implicit Euler underdamped spring step for tactile carousel motion with
 * smooth acceleration, subtle natural overshoot, and clean magnetic settle.
 */
export function stepCarouselSpring({
  position,
  velocity,
  target,
  dt,
  stiffness = 175,
  damping = 17.5
}: CarouselSpringParams): CarouselSpringState {
  const safeDt = clamp(dt, 0.001, 0.04);
  const displacement = target - position;
  const springAccel = displacement * stiffness - velocity * damping;
  const nextVelocity = velocity + springAccel * safeDt;
  const nextPosition = position + nextVelocity * safeDt;

  const isSettled =
    Math.abs(target - nextPosition) < 0.0008 && Math.abs(nextVelocity) < 0.004;

  if (isSettled) {
    return { position: target, velocity: 0, settled: true };
  }

  return {
    position: nextPosition,
    velocity: nextVelocity,
    settled: false
  };
}

/**
 * Computes smooth horizontal circular-arc placement for a card at `itemIndex`
 * given a continuous `virtualPos` and instantaneous angular `velocity`.
 * For `total >= 3`, opacity smoothly reaches 0 before the backside wrap seam
 * (`total / 2`) so cards never visibly jump across the stage.
 */
export function computeCircularCardLayout({
  itemIndex,
  virtualPos,
  total,
  spacing,
  velocity = 0
}: CircularCardLayoutParams): CircularCardLayout {
  if (total <= 1) {
    return {
      offset: 0,
      translateX: 0,
      translateY: 0,
      scale: 1,
      rotateY: 0,
      rotateZ: 0,
      opacity: 1,
      blurPx: 0,
      brightness: 1,
      zIndex: 30,
      isInteractive: true,
      isActive: true
    };
  }

  const bankLean = clamp(velocity * 2.1, -6.5, 6.5);

  if (total === 2) {
    const normalized = ((virtualPos % 2) + 2) % 2;
    const t = normalized <= 1 ? normalized : 2 - normalized;
    const signedOffset = itemIndex === 0 ? -t : 1 - t;
    const absOffset = Math.abs(signedOffset);

    return {
      offset: Number(signedOffset.toFixed(4)),
      translateX: Number((signedOffset * spacing * 0.94).toFixed(2)),
      translateY: Number((absOffset * absOffset * 16).toFixed(2)),
      scale: Number((1 - absOffset * 0.1).toFixed(4)),
      rotateY: Number(clamp(-signedOffset * 12 + bankLean, -24, 24).toFixed(2)),
      rotateZ: Number((signedOffset * 2.2).toFixed(2)),
      opacity: Number((1 - absOffset * 0.2).toFixed(4)),
      blurPx: Number((Math.max(0, absOffset - 0.65) * 1.4).toFixed(2)),
      brightness: Number((1 - absOffset * 0.12).toFixed(3)),
      zIndex: Math.round(30 - absOffset * 10),
      isInteractive: true,
      isActive: absOffset < 0.35
    };
  }

  const offset = computeCircularOffset(itemIndex, virtualPos, total);
  const absOffset = Math.abs(offset);
  const half = total / 2;

  // Fan cards along a pronounced 3D horizontal circular arc
  const compressedOffset = offset * (1 - Math.min(absOffset, 2.5) * 0.055);
  const translateX = compressedOffset * spacing;
  const translateY = Math.min(absOffset * absOffset * 18, 86);
  const scale = clamp(1 - absOffset * 0.108, 0.72, 1);
  const rotateY = clamp(-offset * 12.5 + bankLean, -28, 28);
  const rotateZ = clamp(offset * 2.1 - bankLean * 0.25, -6, 6);

  // Subtle depth-of-field blur & dimming on flanking/receding cards
  const blurPx = absOffset <= 0.4 ? 0 : clamp((absOffset - 0.4) * 1.25, 0, 2.8);
  const brightness = clamp(1 - absOffset * 0.11, 0.74, 1);

  // Fade smoothly to 0 strictly before the backside wrap seam `half`
  const visibleLimit = Math.min(2.18, half - 0.08);
  const fadeStart = Math.max(1.05, visibleLimit - 0.42);
  let opacity: number;

  if (absOffset <= 1) {
    opacity = 1 - absOffset * 0.18;
  } else if (absOffset <= fadeStart) {
    const t = (absOffset - 1) / Math.max(fadeStart - 1, 0.001);
    opacity = 0.82 - t * 0.38;
  } else if (absOffset < visibleLimit) {
    const t = (absOffset - fadeStart) / Math.max(visibleLimit - fadeStart, 0.001);
    opacity = 0.44 * (1 - t);
  } else {
    opacity = 0;
  }

  const zIndex = Math.max(0, Math.round(30 - absOffset * 10));

  return {
    offset: Number(offset.toFixed(4)),
    translateX: Number(translateX.toFixed(2)),
    translateY: Number(translateY.toFixed(2)),
    scale: Number(scale.toFixed(4)),
    rotateY: Number(rotateY.toFixed(2)),
    rotateZ: Number(rotateZ.toFixed(2)),
    opacity: Number(clamp(opacity, 0, 1).toFixed(4)),
    blurPx: Number(blurPx.toFixed(2)),
    brightness: Number(brightness.toFixed(3)),
    zIndex,
    isInteractive: opacity > 0.12,
    isActive: absOffset < 0.35
  };
}







