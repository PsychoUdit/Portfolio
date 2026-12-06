import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPERIENCE_AND_EDUCATION,
  MORE_GITHUB_REPOS,
  PROFILE,
  PROJECTS,
  SERVICES,
  SKILL_GROUPS
} from '../data/portfolioData';
import {
  buildContactPayload,
  buildMailtoLink,
  buildResumeHtml,
  buildWhatsAppLink,
  computeCardMotion,
  computeCategorySwitchScrollTarget,
  computeCircularCardLayout,
  computeCircularOffset,
  computeEasedHorizontalProgress,
  computePageScrollProgress,
  computeShortestCircularDelta,
  computeStickyHorizontalScroll,
  computeTrackFocusX,
  computeWindowScrollForHorizontalTrack,
  CONTACT_TOPICS,
  createSentMessageRecord,
  filterProjectsByCategory,
  getAdjacentProjectIndex,
  getFeaturedProjects,
  normalizeCircularIndex,
  parseSentMessages,
  resolveActiveSectionId,
  resolveContactEndpoint,
  stepCarouselSpring,
  summarizeGitHubActivity,
  validateContactForm
} from './portfolioLogic';
import { buildResumePdfBytes, sanitizePdfText } from './resumePdf';
import { resolveTechLogoKey } from '../components/TechLogo';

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

test('buildWhatsAppLink formats digits and encodes string or inquiry form payloads', () => {
  const simple = buildWhatsAppLink('+91 62651-19262', 'Hello Udit!');
  assert.equal(simple, 'https://wa.me/916265119262?text=Hello%20Udit!');

  const inquiry = buildWhatsAppLink(PROFILE.whatsappDigits, {
    name: 'Riya Mehta',
    email: 'riya@cafe.in',
    topic: 'Booking / QR / Queue Tool',
    message: 'Need a QR menu for our 20-table cafe in Indore.'
  });
  assert.ok(inquiry.startsWith('https://wa.me/916265119262?text='));
  assert.ok(inquiry.includes(encodeURIComponent('Booking / QR / Queue Tool')));
  assert.ok(inquiry.includes(encodeURIComponent('Riya Mehta')));
});

test('resolveContactEndpoint and buildContactPayload configure real email delivery', () => {
  assert.equal(
    resolveContactEndpoint('Udit301024@gmail.com'),
    'https://formsubmit.co/ajax/Udit301024%40gmail.com'
  );
  assert.equal(
    resolveContactEndpoint('Udit301024@gmail.com', ' https://formspree.io/f/demo123 '),
    'https://formspree.io/f/demo123'
  );

  const payload = buildContactPayload({
    name: ' Kabir Jain ',
    email: ' kabir@studio.in ',
    topic: 'Business Website',
    message: ' Looking for a fast landing page for our studio. '
  });
  assert.equal(payload.name, 'Kabir Jain');
  assert.equal(payload.email, 'kabir@studio.in');
  assert.equal(payload._replyto, 'kabir@studio.in');
  assert.equal(payload.topic, 'Business Website');
  assert.ok(payload._subject.includes('Business Website'));
  assert.ok(payload._subject.includes('Kabir Jain'));
});

test('SERVICES each map to a valid contact topic and LinkedIn URL is free of mobile tracking params', () => {
  assert.equal(SERVICES.length, 3);
  for (const service of SERVICES) {
    assert.ok(CONTACT_TOPICS.includes(service.contactTopic));
    assert.ok(service.ctaLabel.trim().length > 0);
  }
  assert.ok(!PROFILE.linkedinUrl.includes('utm_source'));
});

test('buildResumePdfBytes emits a valid ATS-parseable PDF 1.4 document with links and content', () => {
  const bytes = buildResumePdfBytes({
    name: PROFILE.name,
    subtitle: PROFILE.subtitle,
    location: PROFILE.location,
    email: PROFILE.email,
    phoneDisplay: PROFILE.phoneDisplay,
    githubUrl: PROFILE.githubUrl,
    linkedinUrl: PROFILE.linkedinUrl,
    summary: PROFILE.resumeSummary,
    featuredProjects: getFeaturedProjects(PROJECTS, 3),
    skills: SKILL_GROUPS,
    experience: EXPERIENCE_AND_EDUCATION
  });

  assert.ok(bytes instanceof Uint8Array);
  assert.ok(bytes.length > 2000);

  const pdfText = new TextDecoder('latin1').decode(bytes);
  assert.ok(pdfText.startsWith('%PDF-1.4\n'));
  assert.ok(pdfText.includes('xref\n'));
  assert.ok(pdfText.includes('trailer\n'));
  assert.ok(pdfText.includes('startxref\n'));
  assert.ok(pdfText.trimEnd().endsWith('%%EOF'));

  // Verify real selectable text content & clickable annotations
  assert.ok(pdfText.includes(`(${PROFILE.name}) Tj`));
  assert.ok(pdfText.includes(`(${PROFILE.email}) Tj`));
  assert.ok(pdfText.includes('(Online Doctor Queue) Tj'));
  assert.ok(pdfText.includes('(Travel Business Admin Panel) Tj'));
  assert.ok(pdfText.includes('(Dine-In QR Menu) Tj'));
  assert.ok(pdfText.includes('/Subtype /Link'));
  assert.ok(pdfText.includes(`/URI (mailto:${PROFILE.email})`));
  assert.ok(pdfText.includes(`/URI (${PROFILE.githubUrl})`));

  // Verify Unicode punctuation sanitization
  assert.equal(sanitizePdfText('React — Next.js · Node.js'), 'React - Next.js | Node.js');
});

test('getAdjacentProjectIndex cycles forward and backward cleanly across all projects', () => {
  assert.equal(getAdjacentProjectIndex(0, 6, 1), 1);
  assert.equal(getAdjacentProjectIndex(5, 6, 1), 0);
  assert.equal(getAdjacentProjectIndex(0, 6, -1), 5);
  assert.equal(getAdjacentProjectIndex(3, 6, -1), 2);
  assert.equal(getAdjacentProjectIndex(0, 0, 1), -1);
});

test('summarizeGitHubActivity aggregates own repos, stars, top languages, and latest push', () => {
  const summary = summarizeGitHubActivity(
    { public_repos: 14 },
    [
      { language: 'TypeScript', stargazers_count: 3, pushed_at: '2026-11-10T08:00:00Z', fork: false },
      { language: 'TypeScript', stargazers_count: 2, pushed_at: '2026-10-01T08:00:00Z', fork: false },
      { language: 'JavaScript', stargazers_count: 1, pushed_at: '2026-09-12T08:00:00Z', fork: false },
      { language: 'CSS', stargazers_count: 0, pushed_at: '2026-08-01T08:00:00Z', fork: false },
      { language: 'Python', stargazers_count: 99, pushed_at: '2026-12-01T08:00:00Z', fork: true }
    ]
  );

  assert.equal(summary.publicRepos, 14);
  assert.equal(summary.totalStars, 6);
  assert.deepEqual(summary.topLanguages, ['TypeScript', 'CSS', 'JavaScript']);
  assert.equal(summary.lastPushedLabel, 'Nov 2026');
});

test('every project includes architecture challenge/solution and live demo walkthrough steps', () => {
  for (const project of PROJECTS) {
    assert.ok(project.architecture.challenge.trim().length > 20);
    assert.ok(project.architecture.solution.trim().length > 20);
    assert.ok(project.demoSteps.length >= 2);
  }
});

test('every technology in projects, GitHub repos, and skills maps to a dedicated logo', () => {
  const allTechs = new Set<string>();
  for (const project of PROJECTS) {
    for (const tech of project.technologies) {
      allTechs.add(tech);
    }
  }
  for (const repo of MORE_GITHUB_REPOS) {
    for (const tech of repo.stack) {
      allTechs.add(tech);
    }
  }
  for (const group of SKILL_GROUPS) {
    for (const skill of group.items) {
      allTechs.add(skill);
    }
  }

  assert.ok(allTechs.size >= 20);
  for (const tech of allTechs) {
    assert.notEqual(
      resolveTechLogoKey(tech),
      'generic',
      `Expected dedicated logo key for "${tech}"`
    );
  }
  assert.equal(resolveTechLogoKey('Unknown Future Tool'), 'generic');
});

test('circular carousel offset and shortest delta wrap seamlessly across negative and positive boundaries', () => {
  assert.equal(normalizeCircularIndex(-1, 6), 5);
  assert.equal(normalizeCircularIndex(6, 6), 0);
  assert.equal(normalizeCircularIndex(14, 6), 2);

  // On a 6-item ring centered at 0, item 5 is immediately to the left (-1) and item 1 is to the right (+1)
  assert.equal(computeCircularOffset(0, 0, 6), 0);
  assert.equal(computeCircularOffset(1, 0, 6), 1);
  assert.equal(computeCircularOffset(5, 0, 6), -1);
  assert.equal(computeCircularOffset(4, 0, 6), -2);
  assert.equal(computeCircularOffset(3, 0, 6), 3);

  // Wrapping negatively from 0 to -1 places item 5 at center (0) and item 0 at +1
  assert.equal(computeCircularOffset(5, -1, 6), 0);
  assert.equal(computeCircularOffset(0, -1, 6), 1);

  // Shortest path jumps take the shorter direction around the ring
  assert.equal(computeShortestCircularDelta(0, 5, 6), -1);
  assert.equal(computeShortestCircularDelta(5, 0, 6), 1);
  assert.equal(computeShortestCircularDelta(1, 4, 6), 3);
  assert.equal(computeShortestCircularDelta(0, 2, 3), -1);
});

test('computeCircularCardLayout fades backside cards to zero before the wrap seam and centers active cards', () => {
  // 6-card ring: active card is centered at full scale/opacity; seam card (offset 3) is hidden
  const center = computeCircularCardLayout({ itemIndex: 0, virtualPos: 0, total: 6, spacing: 390 });
  const leftNeighbor = computeCircularCardLayout({ itemIndex: 5, virtualPos: 0, total: 6, spacing: 390 });
  const rightNeighbor = computeCircularCardLayout({ itemIndex: 1, virtualPos: 0, total: 6, spacing: 390 });
  const backside = computeCircularCardLayout({ itemIndex: 3, virtualPos: 0, total: 6, spacing: 390 });

  assert.equal(center.translateX, 0);
  assert.equal(center.scale, 1);
  assert.equal(center.opacity, 1);
  assert.equal(center.isActive, true);

  assert.ok(leftNeighbor.translateX < 0);
  assert.ok(rightNeighbor.translateX > 0);
  assert.equal(leftNeighbor.translateX, -rightNeighbor.translateX);
  assert.equal(leftNeighbor.opacity, rightNeighbor.opacity);
  assert.equal(leftNeighbor.isInteractive, true);

  assert.equal(backside.opacity, 0);
  assert.equal(backside.isInteractive, false);

  // 3-card ring: backside seam at ±1.5 must also be opacity 0
  const threeSeam = computeCircularCardLayout({ itemIndex: 2, virtualPos: 0.5, total: 3, spacing: 390 });
  assert.equal(threeSeam.opacity, 0);

  // 2-card and 1-card fallbacks stay visible and centered on active item
  const twoActive = computeCircularCardLayout({ itemIndex: 1, virtualPos: 1, total: 2, spacing: 390 });
  assert.equal(twoActive.translateX, 0);
  assert.equal(twoActive.isActive, true);

  const single = computeCircularCardLayout({ itemIndex: 0, virtualPos: 0, total: 1, spacing: 390 });
  assert.equal(single.translateX, 0);
  assert.equal(single.scale, 1);
  assert.equal(single.opacity, 1);
  assert.equal(single.blurPx, 0);
});

test('stepCarouselSpring animates smoothly with subtle underdamped overshoot and settles cleanly', () => {
  let state = { position: 0, velocity: 0, settled: false };
  let peak = 0;
  for (let i = 0; i < 120; i += 1) {
    state = stepCarouselSpring({
      position: state.position,
      velocity: state.velocity,
      target: 1,
      dt: 1 / 60
    });
    if (state.position > peak) {
      peak = state.position;
    }
    if (state.settled) {
      break;
    }
  }

  assert.equal(state.settled, true);
  assert.equal(state.position, 1);
  assert.equal(state.velocity, 0);
  assert.ok(peak > 1.01 && peak < 1.15, `Expected subtle spring overshoot, got ${peak}`);

  // Velocity banking tilts cards dynamically during fast spins
  const stillCard = computeCircularCardLayout({ itemIndex: 0, virtualPos: 0, total: 6, spacing: 390, velocity: 0 });
  const spinningCard = computeCircularCardLayout({ itemIndex: 0, virtualPos: 0, total: 6, spacing: 390, velocity: 2.5 });
  assert.equal(stillCard.rotateY, 0);
  assert.ok(spinningCard.rotateY > 0);
});





