import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPERIENCE_AND_EDUCATION,
  MORE_GITHUB_REPOS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS
} from '../data/portfolioData';
import {
  buildMailtoLink,
  buildResumeHtml,
  computeCardMotion,
  computeCategorySwitchScrollTarget,
  computeEasedHorizontalProgress,
  computePageScrollProgress,
  computeStickyHorizontalScroll,
  computeTrackFocusX,
  computeWindowScrollForHorizontalTrack,
  createSentMessageRecord,
  filterProjectsByCategory,
  getFeaturedProjects,
  parseSentMessages,
  resolveActiveSectionId,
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

test('computePageScrollProgress handles zero-overflow and clamps scroll ratio', () => {
  assert.equal(computePageScrollProgress(0, 800, 900), 0);
  assert.equal(computePageScrollProgress(0, 3000, 1000), 0);
  assert.equal(computePageScrollProgress(1000, 3000, 1000), 0.5);
  assert.equal(computePageScrollProgress(2500, 3000, 1000), 1);
  assert.equal(computePageScrollProgress(-50, 3000, 1000), 0);
});

test('computeEasedHorizontalProgress applies symmetric entry/exit scroll-break dwell', () => {
  assert.equal(computeEasedHorizontalProgress(0, 0.07), 0);
  assert.equal(computeEasedHorizontalProgress(0.06, 0.07), 0);
  assert.equal(computeEasedHorizontalProgress(0.5, 0.07), 0.5);
  assert.equal(computeEasedHorizontalProgress(0.94, 0.07), 1);
  assert.equal(computeEasedHorizontalProgress(1, 0.07), 1);

  const early = computeEasedHorizontalProgress(0.25, 0.07);
  const late = computeEasedHorizontalProgress(0.75, 0.07);
  assert.ok(early > 0 && early < 0.5);
  assert.ok(Math.abs(early + late - 1) < 1e-6);
});

test('resolveActiveSectionId picks the latest section crossing the viewport activation line', () => {
  const sections = [
    { id: 'home', top: -800 },
    { id: 'projects', top: -200 },
    { id: 'services', top: 180 },
    { id: 'about', top: 900 }
  ];
  assert.equal(resolveActiveSectionId(sections, 260), 'services');
  assert.equal(resolveActiveSectionId(sections, 120), 'projects');
  assert.equal(resolveActiveSectionId([{ id: 'home', top: 300 }, { id: 'projects', top: 900 }], 200), 'home');
  assert.equal(resolveActiveSectionId([], 200), '');
});

test('computeCategorySwitchScrollTarget anchors scroll to pin start only when scrolled into pin', () => {
  assert.equal(
    computeCategorySwitchScrollTarget({
      currentWindowScrollY: 500,
      outerTopInViewport: 180,
      stickyTopOffset: 64
    }),
    null
  );

  assert.equal(
    computeCategorySwitchScrollTarget({
      currentWindowScrollY: 800,
      outerTopInViewport: 64,
      stickyTopOffset: 64
    }),
    null
  );

  assert.equal(
    computeCategorySwitchScrollTarget({
      currentWindowScrollY: 1600,
      outerTopInViewport: -736,
      stickyTopOffset: 64
    }),
    800
  );
});

test('getFeaturedProjects returns 3 strong flagship projects with live demos and GitHub repos', () => {
  const featured = getFeaturedProjects(PROJECTS, 3);
  assert.equal(featured.length, 3);
  assert.deepEqual(
    featured.map((p) => p.id),
    ['online-doctor-queue', 'travel-business-admin-panel', 'dine-in-qr-menu']
  );
  for (const project of featured) {
    assert.ok(project.liveLink.startsWith('https://'));
    assert.ok(project.codeLink.startsWith('https://github.com/'));
  }
});

test('buildResumeHtml renders escaped ATS resume with identity, skills, top 3 projects, and links', () => {
  const html = buildResumeHtml({
    name: PROFILE.name,
    subtitle: PROFILE.subtitle,
    location: PROFILE.location,
    email: PROFILE.email,
    phoneDisplay: PROFILE.phoneDisplay,
    githubUrl: PROFILE.githubUrl,
    linkedinUrl: PROFILE.linkedinUrl,
    summary: 'Full-stack developer <script>alert(1)</script>',
    featuredProjects: getFeaturedProjects(PROJECTS, 3),
    skills: SKILL_GROUPS,
    experience: EXPERIENCE_AND_EDUCATION
  });

  assert.ok(html.includes(PROFILE.name));
  assert.ok(html.includes(PROFILE.email));
  assert.ok(html.includes(PROFILE.githubUrl));
  assert.ok(html.includes('Online Doctor Queue'));
  assert.ok(html.includes('Travel Business Admin Panel'));
  assert.ok(html.includes('Dine-In QR Menu'));
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});





