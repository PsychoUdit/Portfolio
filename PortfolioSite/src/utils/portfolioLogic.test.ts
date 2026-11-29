import test from 'node:test';
import assert from 'node:assert/strict';
import { MORE_GITHUB_REPOS, PROFILE, PROJECTS } from '../data/portfolioData';
import {
  buildMailtoLink,
  computeCardMotion,
  computeStickyHorizontalScroll,
  computeTrackFocusX,
  computeWindowScrollForHorizontalTrack,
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

test('computeStickyHorizontalScroll maps vertical pin progress cleanly and clamps bounds', () => {
  const beforePin = computeStickyHorizontalScroll({
    outerTopInViewport: 240,
    stickyTopOffset: 64,
    pinDistance: 1200,
    maxHorizontalScroll: 1200
  });
  assert.equal(beforePin.progress, 0);
  assert.equal(beforePin.targetScrollLeft, 0);

  const midPin = computeStickyHorizontalScroll({
    outerTopInViewport: -536,
    stickyTopOffset: 64,
    pinDistance: 1200,
    maxHorizontalScroll: 1200
  });
  assert.equal(midPin.progress, 0.5);
  assert.equal(midPin.targetScrollLeft, 600);

  const pastPin = computeStickyHorizontalScroll({
    outerTopInViewport: -1500,
    stickyTopOffset: 64,
    pinDistance: 1200,
    maxHorizontalScroll: 1200
  });
  assert.equal(pastPin.progress, 1);
  assert.equal(pastPin.targetScrollLeft, 1200);

  const noOverflow = computeStickyHorizontalScroll({
    outerTopInViewport: -200,
    stickyTopOffset: 64,
    pinDistance: 0,
    maxHorizontalScroll: 0
  });
  assert.equal(noOverflow.progress, 0);
  assert.equal(noOverflow.targetScrollLeft, 0);
});

test('computeWindowScrollForHorizontalTrack syncs horizontal track scroll back to vertical page offset', () => {
  const result = computeWindowScrollForHorizontalTrack({
    currentWindowScrollY: 836,
    outerTopInViewport: 64,
    stickyTopOffset: 64,
    pinDistance: 1200,
    scrollLeft: 600,
    maxHorizontalScroll: 1200
  });
  assert.equal(result.progress, 0.5);
  assert.equal(result.targetWindowScrollY, 1436);

  const clampedEnd = computeWindowScrollForHorizontalTrack({
    currentWindowScrollY: 1000,
    outerTopInViewport: -100,
    stickyTopOffset: 64,
    pinDistance: 1200,
    scrollLeft: 1800,
    maxHorizontalScroll: 1200
  });
  assert.equal(clampedEnd.progress, 1);
  assert.equal(clampedEnd.targetWindowScrollY, 2036);
});

test('computeTrackFocusX and computeCardMotion produce smooth centered focus and edge parallax', () => {
  assert.equal(computeTrackFocusX(0, 1440, 0), 720);
  assert.equal(computeTrackFocusX(0, 1440, 1), 720);
  assert.equal(computeTrackFocusX(0, 390, 0), 195);
  assert.equal(computeTrackFocusX(0, 390, 1), 195);

  const centered = computeCardMotion(500, 500, 1440);
  assert.equal(centered.scale, 1);
  assert.equal(centered.opacity, 1);
  assert.equal(centered.parallaxX, 0);

  const enteringRight = computeCardMotion(1300, 500, 1440);
  assert.ok(enteringRight.scale < 1);
  assert.ok(enteringRight.opacity < 1);
  assert.ok(enteringRight.parallaxX < 0);

  const exitingLeft = computeCardMotion(-300, 500, 1440);
  assert.ok(exitingLeft.parallaxX > 0);
});


