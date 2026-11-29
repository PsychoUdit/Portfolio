import type {
  ExperienceItem,
  ProjectCategory,
  ProjectItem,
  SkillGroup
} from '../data/portfolioData';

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





