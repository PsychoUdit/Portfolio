import test from 'node:test';
import assert from 'node:assert/strict';
import { MORE_GITHUB_REPOS, PROFILE, PROJECTS } from '../data/portfolioData';
import {
  buildMailtoLink,
  createSentMessageRecord,
  filterProjectsByCategory,
  parseSentMessages,
  validateContactForm
} from './portfolioLogic';

test('filterProjectsByCategory returns all 6 live projects for "all" and narrows accurately', () => {
  assert.equal(filterProjectsByCategory(PROJECTS, 'all').length, 6);

  const webapps = filterProjectsByCategory(PROJECTS, 'webapp');
  assert.equal(webapps.length, 2);
  assert.deepEqual(
    webapps.map((p) => p.id),
    ['online-doctor-queue', 'travel-business-admin-panel']
  );

  const business = filterProjectsByCategory(PROJECTS, 'business');
  assert.equal(business.length, 3);

  const creative = filterProjectsByCategory(PROJECTS, 'creative');
  assert.equal(creative.length, 1);
  assert.equal(creative[0].id, 'cinematic-studio-landing');

  assert.equal(MORE_GITHUB_REPOS.length, 2);
});

test('validateContactForm rejects empty or invalid inputs and accepts valid submissions', () => {
  const empty = validateContactForm({
    name: '',
    email: 'not-an-email',
    topic: null,
    message: 'short'
  });
  assert.equal(empty.isValid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.message);

  const valid = validateContactForm({
    name: 'Ananya Verma',
    email: 'ananya@cafeindore.in',
    topic: 'Business Website',
    message: 'Hi Udit, we need a clean QR menu and site for our cafe.'
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildMailtoLink includes recipient, topic, and message body', () => {
  const href = buildMailtoLink(PROFILE.email, {
    name: 'Vikram Patel',
    email: 'vikram@clinic.in',
    topic: 'Web App / MVP',
    message: 'Interested in a live queue system for our dental clinic.'
  });
  assert.ok(href.startsWith(`mailto:${encodeURIComponent(PROFILE.email)}?subject=`));
  assert.ok(href.includes(encodeURIComponent('Web App / MVP')));
  assert.ok(href.includes(encodeURIComponent('Vikram Patel')));
});

test('createSentMessageRecord and parseSentMessages persist and handle corrupt data safely', () => {
  const rec = createSentMessageRecord(
    {
      name: 'Neha Joshi',
      email: 'neha@startup.io',
      topic: 'Full-Time / Role',
      message: 'Would love to chat about a React developer role on our team.'
    },
    '2026-11-28T09:00:00.000Z'
  );
  assert.ok(rec.id.startsWith('MSG-'));
  const parsed = parseSentMessages(JSON.stringify([rec]));
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].name, 'Neha Joshi');
  assert.deepEqual(parseSentMessages('{bad json'), []);
  assert.deepEqual(parseSentMessages(null), []);
});
