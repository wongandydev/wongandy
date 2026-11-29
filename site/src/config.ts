/**
 * Site-level configuration — the singular, non-repeating content:
 * identity, hero copy, contact details, nav, and the Swift hero animation.
 *
 * Repeating content (jobs, projects, writing, skills, metrics) lives in the
 * file-based collections under src/content/ — see src/content.config.ts.
 */

export const site = {
  name: 'Andy Wong',
  brand: 'wongandy',
  tld: '.com',
  title: 'Andy Wong — Senior iOS Engineer',
  description:
    'Andy Wong is a Senior iOS Engineer in New York City. Currently building digital identity at CLEAR for 33M+ members.',
  url: 'https://wongandy.com',

  email: 'wongandy97@gmail.com',
  location: 'New York, NY',
  role: 'Senior iOS Engineer',
  resume: '/Resume.pdf',

  hero: {
    eyebrow: 'New York, NY · Senior iOS Engineer',
    // {accent} marks the phrase highlighted in the keyword color.
    headline: 'I ship iOS apps that {accent} people rely on.',
    accent: '33 million',
    lede: 'I’m Andy Wong. For the last 7 years I’ve taken iOS products from idea to the App Store — currently leading workstreams on <strong>digital identity at CLEAR</strong>, where my work runs at airport-security scale with a <strong>99.99% crash-free rate</strong>.',
  },

  contact: {
    heading: 'Let’s build something.',
    body: 'Whether it’s a full-time role, a contract project, or a quick question about iOS — my inbox is open.',
    note: '// usually replies within a day',
  },

  socials: {
    github: 'https://github.com/wongandydev',
    linkedin: 'https://www.linkedin.com/in/wongandydev',
    medium: 'https://medium.com/@wongandydev',
  },

  // Root-relative ("/#…") so the nav works from every page, not just "/".
  nav: [
    { label: 'experience', href: '/#experience' },
    { label: 'work', href: '/#work' },
    { label: 'skills', href: '/#skills' },
    { label: 'elsewhere', href: '/#elsewhere' },
    { label: 'hire', href: '/hire' },
    { label: 'resume', href: '/Resume.pdf' },
  ],

  /** The freelance page at /hire. Offerings themselves live in src/content/services/. */
  hire: {
    title: 'Hire Andy Wong — Freelance iOS Engineer',
    description:
      'Freelance senior iOS engineering: new app builds, contract work, audits and rescues, and hourly advisory. Based in New York, working with teams anywhere.',
    eyebrow: 'freelance · iOS',
    headline: 'Senior iOS engineering, {accent}.',
    accent: 'on contract',
    lede: 'I build, fix, and level up iOS apps for startups and product teams. You get the same engineer who ships to <strong>33M+ members at CLEAR</strong>, with a <strong>99.99% crash-free rate</strong>, working on your product.',
    availability: 'Booking a limited number of projects',
    process: [
      { step: 'Intro', body: 'Send a short brief. I’ll reply within a day to say whether I’m a fit, and if I’m not, who might be.' },
      { step: 'Scope', body: 'A 30-minute call to pin down goals, timeline, and constraints, then a written proposal with a clear quote.' },
      { step: 'Build', body: 'Work ships in small, reviewable increments, with weekly updates and a TestFlight build you can tap through.' },
      { step: 'Handoff', body: 'Docs, a walkthrough, and a codebase your team owns outright. I can stay on call for support if you want.' },
    ],
    faq: [
      { q: 'What do you charge?', a: 'It depends on scope, so every engagement gets its own quote. Fixed-scope work is quoted as a project price, and contract or advisory work is billed by the hour or the week. Send a brief and I’ll come back with numbers.' },
      { q: 'Do you work with teams outside New York?', a: 'Yes. I work remotely and async-first, and I overlap with US time zones.' },
      { q: 'Do you do Android or web too?', a: 'iOS is my specialty and where I add the most value. I’m comfortable working alongside Android, web, and backend engineers, and I’ve built the APIs my apps talk to.' },
      { q: 'Will you sign an NDA?', a: 'Of course. Send it over with your brief.' },
      { q: 'Who owns the code?', a: 'You do. All code and IP transfer to you on payment.' },
    ],
    contact: {
      heading: 'Tell me about your project.',
      body: 'The button opens an email with a short brief template already filled in. Answer what you can and I’ll take it from there.',
      note: '// usually replies within a day',
      subject: 'Project inquiry',
      brief: [
        'Hi Andy,',
        '',
        'What we’re building:',
        '',
        'What we need help with (new build / contract / audit / advisory):',
        '',
        'Timeline:',
        '',
        'Budget range (if known):',
        '',
        'Links (App Store, site, repo):',
        '',
      ].join('\n'),
    },
  },
} as const;

/**
 * The typed Swift snippet in the hero code window.
 * Each line is an array of [tokenType, text] pairs.
 * Token types map to the Xcode-dark palette (see global.css .tok-*).
 */
export type Tok = [string, string];
export const heroCode: Tok[][] = [
  [['kw', 'import'], ['pl', ' '], ['type', 'Foundation']],
  [],
  [['kw', 'struct'], ['pl', ' '], ['type', 'AndyWong'], ['pl', ': '], ['type', 'Engineer'], ['pl', ' {']],
  [['pl', '    '], ['kw', 'let'], ['pl', ' '], ['prop', 'role'], ['pl', ' = '], ['str', '"Senior iOS Engineer"']],
  [['pl', '    '], ['kw', 'let'], ['pl', ' '], ['prop', 'location'], ['pl', ' = '], ['str', '"New York, NY"']],
  [['pl', '    '], ['kw', 'let'], ['pl', ' '], ['prop', 'yearsShipping'], ['pl', ' = '], ['num', '7']],
  [],
  [['pl', '    '], ['kw', 'func'], ['pl', ' '], ['fn', 'ship'], ['pl', '() -> '], ['type', 'App'], ['pl', ' {']],
  [['pl', '        '], ['com', '// 33M users · 99.99% crash-free']],
  [['pl', '        '], ['kw', 'return'], ['pl', ' '], ['type', 'App'], ['pl', '(quality: .'], ['prop', 'obsessive'], ['pl', ')']],
  [['pl', '    }']],
  [['pl', '}']],
];

/** The static snippet in the /hire hero code window. */
export const hireCode: Tok[][] = [
  [['kw', 'enum'], ['pl', ' '], ['type', 'Engagement'], ['pl', ' {']],
  [['pl', '    '], ['kw', 'case'], ['pl', ' '], ['prop', 'appBuild'], ['pl', '(scope: '], ['type', 'Scope'], ['pl', ')']],
  [['pl', '    '], ['kw', 'case'], ['pl', ' '], ['prop', 'contract'], ['pl', '(hoursPerWeek: '], ['type', 'Int'], ['pl', ')']],
  [['pl', '    '], ['kw', 'case'], ['pl', ' '], ['prop', 'audit'], ['pl', '(app: '], ['type', 'URL'], ['pl', ')']],
  [['pl', '    '], ['kw', 'case'], ['pl', ' '], ['prop', 'advisory'], ['pl', '(hours: '], ['type', 'Int'], ['pl', ')']],
  [['pl', '}']],
  [],
  [['kw', 'let'], ['pl', ' '], ['prop', 'next'], ['pl', ' = '], ['kw', 'try await'], ['pl', ' '], ['type', 'AndyWong'], ['pl', '.'], ['fn', 'hire'], ['pl', '(']],
  [['pl', '    for: .'], ['prop', 'appBuild'], ['pl', '(scope: .'], ['prop', 'mvp'], ['pl', '),']],
  [['pl', '    timeline: .'], ['fn', 'weeks'], ['pl', '('], ['num', '8'], ['pl', ')']],
  [['pl', ')']],
  [['com', '// → shipped, on the App Store']],
];
