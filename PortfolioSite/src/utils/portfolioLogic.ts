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
