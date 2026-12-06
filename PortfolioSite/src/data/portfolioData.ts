import type { ContactTopic } from '../utils/portfolioLogic';

export type ProjectCategory = 'all' | 'webapp' | 'business' | 'creative';

export interface ProjectItem {
  id: string;
  title: string;
  tag: string;
  featured?: boolean;
  highlight?: string;
  category: Exclude<ProjectCategory, 'all'>;
  year: string;
  description: string;
  whyItMatters: string;
  architecture: {
    challenge: string;
    solution: string;
  };
  howItWorks: string[];
  demoSteps: string[];
  technologies: string[];
  image: string;
  imageCropClass: string;
  liveLink: string;
  codeLink: string;
}

export interface RepoArchiveItem {
  id: string;
  name: string;
  stack: string[];
  description: string;
  codeLink: string;
}

export interface ServiceOffering {
  id: string;
  index: string;
  title: string;
  description: string;
  contactTopic: ContactTopic;
  ctaLabel: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
}

export interface ExperienceItem {
  id: string;
  type: 'experience' | 'education';
  title: string;
  organization: string;
  period: string;
  badge?: string;
  description: string;
}

export const PROFILE = {
  monogram: 'UC',
  name: 'Udit Chouhan',
  greeting: "Hi, I'm",
  subtitle: 'Full-Stack & React Web Developer',
  identityLine: 'BCA (2023–2026) · React, Next.js, TypeScript & Node.js · Indore, India',
  statusLine: 'Open for full-stack roles & freelance projects',
  intro:
    'I build clean, fast websites and custom web apps—from real-time clinic queue systems and operations dashboards to restaurant QR menus. Based in Indore, India.',
  resumeSummary:
    'Full-Stack & React Web Developer completing a Bachelor of Computer Applications (2023–2026) in Indore, India. Experienced in building production web apps, operations dashboards, and responsive business websites using React, Next.js, TypeScript, Node.js, and Supabase/MongoDB.',
  location: 'Indore, India',
  email: 'Udit301024@gmail.com',
  phoneDisplay: '+91 6265119262',
  phoneHref: 'tel:+916265119262',
  whatsappDigits: '916265119262',
  whatsappDefaultMessage:
    "Hi Udit, I came across your portfolio and would like to connect about a project or role.",
  githubUrl: 'https://github.com/PsychoUdit',
  githubHandle: 'github.com/PsychoUdit',
  linkedinUrl: 'https://www.linkedin.com/in/udit-chouhan-a3b454283',
  portraitSrc: '/PFP.jpg',
  aboutBio:
    "I'm Udit, a BCA graduate and full-stack web developer based in Indore. I enjoy turning practical, everyday problems—like messy clinic queues or paper restaurant menus—into simple, reliable web apps. Outside of coding, you'll usually find me skateboarding, dancing, or listening to hip-hop and podcasts.",
  hobbies: ['Skateboarding', 'Dancing', 'Traveling', 'Hip-Hop & Pop', 'Podcasts']
} as const;

export const PROJECT_FILTERS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'webapp', label: 'Web Apps' },
  { id: 'business', label: 'Business & Client' },
  { id: 'creative', label: 'Interactive UI' }
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'online-doctor-queue',
    title: 'Online Doctor Queue',
    tag: 'Real-Time Web App',
    featured: true,
    highlight: 'Live patient token tracking + clinic staff dashboard',
    category: 'webapp',
    year: '2026',
    description:
      'Built to fix long, unpredictable waiting room lines at a local clinic. Patients can check their live queue position and estimated wait time from their phone instead of crowding the lobby.',
    whyItMatters:
      'Waiting rooms at neighborhood clinics get packed quickly because nobody knows when their turn is coming. This app gives patients a live token view on their phone so they can arrive right on time.',
    architecture: {
      challenge:
        'Keeping patient token numbers and estimated wait times synchronized across clinic reception and multiple phones without manual page refreshes or duplicate token collisions.',
      solution:
        'Structured separate Patient and Staff state views backed by Supabase real-time subscriptions and atomic queue status transitions (waiting, in-consultation, completed).'
    },
    howItWorks: [
      'Patients open the live Patient View to join the queue remotely and watch their token position update in real time.',
      'Clinic reception uses a dedicated Staff Dashboard to call the next patient, pause the line, or handle walk-ins.',
      'Powered by React, TypeScript, Node.js, and Supabase so wait estimates stay accurate without refreshing the page.'
    ],
    demoSteps: [
      'Join the queue from the Patient View to generate a live token and estimated wait time.',
      'Switch to the Staff Dashboard to advance or pause the active token and watch the queue state update.'
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'Supabase'],
    image: '/queuedoc.jpg',
    imageCropClass: 'object-cover object-[50%_6%] scale-[1.06]',
    liveLink: 'https://queuedoc-ivory.vercel.app',
    codeLink: 'https://github.com/PsychoUdit/INTANT_DOC_QUEUE'
  },
  {
    id: 'travel-business-admin-panel',
    title: 'Travel Business Admin Panel',
    tag: 'Operations Dashboard',
    featured: true,
    highlight: 'Bookings, itineraries, revenue analytics & team inbox',
    category: 'webapp',
    year: '2026',
    description:
      'An admin workspace built for a travel agency to keep track of bookings, trip itineraries, customer inquiries, revenue trends, and live team activity in one clean interface.',
    whyItMatters:
      'Small travel operators often juggle WhatsApp chats, spreadsheets, and invoices across separate tabs. This dashboard brings bookings, customers, and daily revenue into a single view.',
    architecture: {
      challenge:
        'Organizing dense multi-entity agency operations (bookings, itineraries, customer records, and inbox messages) so staff can switch views rapidly without losing context.',
      solution:
        'Built a modular Next.js and TypeScript workspace shell with isolated feature views, shared KPI summary components, and responsive chart filtering.'
    },
    howItWorks: [
      'Sidebar workspace separating Bookings, Trips & Tours, Customers, Destinations, and Inbox views.',
      'Live overview showing total revenue, active bookings, revenue chart filters, and real-time workspace updates.',
      'Built with Next.js, TypeScript, Tailwind CSS, and modular UI components for fast navigation.'
    ],
    demoSteps: [
      'Toggle the revenue chart timeframe on the Overview screen to inspect booking and revenue trends.',
      'Move between Bookings, Trips & Tours, Customers, and Inbox in the left sidebar to test the full operations workflow.'
    ],
    technologies: ['Next.js', 'TypeScript', 'React', 'Tailwind CSS'],
    image: '/travel-admin.png',
    imageCropClass: 'object-cover object-top',
    liveLink: 'https://travel-business-admin-panel.vercel.app',
    codeLink: 'https://github.com/PsychoUdit/travel-business-admin-panel'
  },
  {
    id: 'dine-in-qr-menu',
    title: 'Dine-In QR Menu',
    tag: 'Client Project',
    featured: true,
    highlight: 'Zero-app mobile QR menu with live dietary filtering',
    category: 'business',
    year: '2025',
    description:
      'Created an interactive QR-code menu for a local restaurant I visited so guests can browse dishes right on their phones and the staff can update items without reprinting paper menus.',
    whyItMatters:
      'After visiting the restaurant in Indore, I noticed how often printed menus go out of date and how helpful quick Veg/Non-veg filtering would be for families dining in.',
    architecture: {
      challenge:
        'Delivering instant dish search and dietary filtering on patchy indoor mobile networks without forcing guests to install an app or wait for heavy reloads.',
      solution:
        'Built a lightweight React single-page menu powered by a structured JSON/REST catalog with client-side category and Veg/Non-veg filtering for sub-frame responsiveness.'
    },
    howItWorks: [
      'Guests scan a table QR code to open the menu straight in their mobile browser—no app download needed.',
      'Includes instant dish search, Veg / Non-veg dietary filters, and restaurant hours and location details.',
      'Built with React and a clean API-driven menu structure so prices and seasonal dishes are easy to update.'
    ],
    demoSteps: [
      'Use the Veg / Non-veg filter toggles and search bar to narrow dishes instantly.',
      'Browse across menu categories on mobile width to see how guests navigate at the table.'
    ],
    technologies: ['React', 'REST API', 'CSS'],
    image: '/menu.jpg',
    imageCropClass: 'object-cover object-[50%_18%] scale-[1.12]',
    liveLink: 'https://Pavilion-dine-menu.vercel.app',
    codeLink: 'https://github.com/PsychoUdit/pavilion-dine-menu'
  },
  {
    id: 'yash-trips',
    title: 'Yash Trips — Travel Agency Site',
    tag: 'Business Website',
    category: 'business',
    year: '2026',
    description:
      'Designed and built a travel website showcasing curated trips across Manali, Goa, and Jaipur with clean storytelling and one-tap WhatsApp inquiry buttons for quick bookings.',
    whyItMatters:
      'Travelers want to feel the mood of a trip right away and message the organizer without filling out long forms. The site focuses on strong destination visuals and instant WhatsApp planning.',
    architecture: {
      challenge:
        'Balancing full-bleed destination photography with fast mobile loading and frictionless lead conversion for travelers browsing on cellular connections.',
      solution:
        'Structured reusable destination cards in Next.js and Tailwind CSS wired to pre-filled WhatsApp inquiry links so each trip opens a ready-to-send booking chat.'
    },
    howItWorks: [
      'Full-bleed destination hero paired with featured multi-day trip cards for Manali, Goa, and Jaipur.',
      'Direct WhatsApp pre-filled message links so interested travelers can start planning a trip immediately.',
      'Built with Next.js, TypeScript, and Tailwind CSS for fast loading on mobile networks.'
    ],
    demoSteps: [
      'Scroll through the Manali, Goa, and Jaipur featured itineraries to inspect card pacing and typography.',
      'Click any trip inquiry CTA to see the pre-filled WhatsApp booking handoff.'
    ],
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    image: '/yash-trips.png',
    imageCropClass: 'object-cover object-top',
    liveLink: 'https://yash-trips.vercel.app',
    codeLink: 'https://github.com/PsychoUdit/yash-trips'
  },
  {
    id: 'local-gym-landing-page',
    title: 'Local Gym Landing Page',
    tag: 'Business Website',
    category: 'business',
    year: '2024',
    description:
      'Designed and built a responsive landing page for my neighborhood gym to showcase memberships, timings, and trainer details—making it easy for new members to inquire online.',
    whyItMatters:
      'My local 24/7 gym relied mostly on walk-ins and word of mouth. Having a clean site made it easy for people finding them online to check hours, pricing, and claim a free trial visit.',
    architecture: {
      challenge:
        'Turning casual local search visitors into booked gym visits while storing trial pass inquiries reliably for front-desk follow-up.',
      solution:
        'Paired a responsive React landing page with a Node.js, Express, and MongoDB backend to validate and persist trial inquiries alongside direct WhatsApp actions.'
    },
    howItWorks: [
      'Clear overview of 24/7 access hours, classes, schedule, and membership options that works cleanly on phones.',
      'Direct Free Trial Pass claim and WhatsApp message links so prospective members can reach the front desk in one tap.',
      'Built with React alongside Node.js, Express, and MongoDB for handling membership inquiries.'
    ],
    demoSteps: [
      'Explore the 24/7 schedule, trainer showcase, and membership tiers across desktop and mobile sizes.',
      'Try the Free Trial Pass inquiry flow to see how prospective members connect with the gym.'
    ],
    technologies: ['React', 'Node.js', 'Express', 'MongoDB'],
    image: '/24fitness.png',
    imageCropClass: 'object-cover object-center scale-[1.24]',
    liveLink: 'https://24-fitness.vercel.app',
    codeLink: 'https://github.com/PsychoUdit/24-Fitness'
  },
  {
    id: 'cinematic-studio-landing',
    title: 'AURELIA — Studio Motion System',
    tag: 'Interactive UI',
    category: 'creative',
    year: '2026',
    description:
      'Custom motion architecture built from scratch with Next.js, Lenis, and Framer Motion—featuring scroll-synced section reveals, reduced-motion fallbacks, and an interactive client testimonial showcase.',
    whyItMatters:
      'Rather than relying on off-the-shelf templates, I engineered a custom choreography layer combining Lenis smooth scrolling with compositor-only transitions to keep frame pacing steady across desktop and mobile.',
    architecture: {
      challenge:
        'Achieving smooth editorial scroll choreography and layered reveals without layout thrashing, janky mobile frames, or breaking accessibility for reduced-motion users.',
      solution:
        'Restricted animations strictly to GPU-composited transform and opacity properties, synchronized Lenis scroll physics, and respected prefers-reduced-motion media queries throughout.'
    },
    howItWorks: [
      'Custom scroll-linked pacing via Lenis with reduced-motion accessibility support and zero layout shift.',
      'Modular capability breakdown, four-stage delivery workflow, and keyboard-accessible testimonial switcher.',
      'Built with Next.js, TypeScript, Framer Motion, Lenis, and Tailwind CSS.'
    ],
    demoSteps: [
      'Scroll smoothly through the landing sections to feel the Lenis pacing and staggered compositor reveals.',
      'Use the interactive testimonial switcher and test keyboard navigation across the workflow sections.'
    ],
    technologies: ['Next.js', 'TypeScript', 'Framer Motion', 'Lenis'],
    image: '/cinematic-landing.png',
    imageCropClass: 'object-cover object-center',
    liveLink: 'https://cinematic-landing-page-rho.vercel.app',
    codeLink: 'https://github.com/PsychoUdit/cinematic-landing-page'
  }
];

export const MORE_GITHUB_REPOS: RepoArchiveItem[] = [
  {
    id: 'tution-app',
    name: 'Tution-App — Role-Based Student & Teacher Booking',
    stack: ['JavaScript', 'Node.js', 'Firebase Auth'],
    description:
      'Multi-role appointment scheduling app with separate Student, Teacher, and Admin workflows, Firebase authentication, and real-time slot approval tracking.',
    codeLink: 'https://github.com/PsychoUdit/Tution-App'
  },
  {
    id: 'codsoft-tasks',
    name: 'Full-Stack Job Board & Blogging Platform (CodSoft)',
    stack: ['React', 'Node.js', 'Express', 'REST APIs'],
    description:
      'Production-focused internship builds including a dual-role Job Board (employer posting + candidate applications) and a multi-user Blogging Platform with authentication and CRUD APIs.',
    codeLink: 'https://github.com/PsychoUdit/CODSOFT_TASKSNO'
  }
];

export const SERVICES: ServiceOffering[] = [
  {
    id: 'business-websites',
    index: '01',
    title: 'Business Websites & Landing Pages',
    description:
      'Clean, mobile-friendly sites for local businesses, clinics, gyms, and startups that load fast and look great on every screen.',
    contactTopic: 'Business Website',
    ctaLabel: 'Inquire about a website'
  },
  {
    id: 'custom-web-apps',
    index: '02',
    title: 'Custom Web Apps & MVPs',
    description:
      'Interactive React and Node.js applications with user logins, databases, and APIs built from scratch.',
    contactTopic: 'Web App / MVP',
    ctaLabel: 'Discuss an app or MVP'
  },
  {
    id: 'booking-menu-queue',
    index: '03',
    title: 'Booking, Menu & Queue Tools',
    description:
      'Practical digital tools—like QR menus or live waiting-list trackers—that save your staff time and make things easier for your customers.',
    contactTopic: 'Booking / QR / Queue Tool',
    ctaLabel: 'Ask about a custom tool'
  }
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    subtitle: 'UI frameworks, styling & interactivity',
    items: [
      'React',
      'Next.js',
      'TypeScript',
      'JavaScript',
      'Tailwind CSS',
      'HTML5 & CSS3',
      'Framer Motion',
      'Bootstrap'
    ]
  },
  {
    id: 'backend',
    title: 'Backend & Databases',
    subtitle: 'APIs, real-time data & persistence',
    items: [
      'Node.js',
      'Express',
      'REST APIs',
      'Supabase',
      'MongoDB',
      'MySQL',
      'Java',
      'JDBC'
    ]
  },
  {
    id: 'tools',
    title: 'Tools & Deployment',
    subtitle: 'Version control, testing & shipping',
    items: ['Git', 'GitHub', 'Vercel', 'Vite', 'Firebase Auth', 'Postman']
  }
];

export const EXPERIENCE_AND_EDUCATION: ExperienceItem[] = [
  {
    id: 'codsoft-internship',
    type: 'experience',
    title: 'Web Development Intern',
    organization: 'CodSoft',
    period: '2024',
    badge: 'Internship',
    description:
      'Built 4 full-stack apps (including a job board and blogging platform) using React, Node.js, and databases.'
  },
  {
    id: 'bca-degree',
    type: 'education',
    title: 'Bachelor of Computer Applications (BCA)',
    organization: 'Govt. Holkar Science College',
    period: '2023 – 2026',
    badge: 'Degree',
    description:
      'Focused on software development, data structures, databases, and full-stack web programming.'
  },
  {
    id: 'higher-secondary',
    type: 'education',
    title: 'Higher Secondary (10+2, PCM)',
    organization: "Little Angel's Convent H.S. School",
    period: '2021 – 2023',
    badge: 'Schooling',
    description:
      'Completed higher secondary education in Physics, Chemistry, and Mathematics.'
  }
];
