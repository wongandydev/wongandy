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

  /**
   * Optional cookieless analytics. Disabled until an owner picks a vendor: set `provider`
   * to 'umami' or 'plausible' and fill in that vendor's fields. While `provider` is empty
   * no script tag is rendered at all. The six events are wired in scripts/track.ts.
   */
  analytics: {
    provider: '' as '' | 'umami' | 'plausible',
    umami: { src: 'https://cloud.umami.is/script.js', websiteId: '' },
    plausible: { src: 'https://plausible.io/js/script.js', domain: 'wongandy.com' },
  },

  socials: {
    github: 'https://github.com/wongandydev',
    linkedin: 'https://www.linkedin.com/in/wongandydev',
    medium: 'https://medium.com/@wongandydev',
  },

  // Root-relative ("/#…") so the nav works from every page, not just "/".
  nav: [
    // Root-relative, so they work from /projects/ too.
    { label: 'experience', href: '/#experience' },
    { label: 'projects', href: '/projects/' },
    { label: 'skills', href: '/#skills' },
    { label: 'elsewhere', href: '/#elsewhere' },
    { label: 'hire', href: '/hire/' },
    { label: 'resume', href: '/Resume.pdf' },
  ],

  /**
   * The freelance page at /hire, built on the shared skin tokens
   * (src/layouts/Studio.astro + src/styles/hire.css). All of its copy lives here
   * and in src/content/services/ (the offerings).
   */
  hire: {
    title: 'Andy Wong — Independent iOS Engineering',
    description:
      'Independent senior iOS engineering: new app builds, contract work, audits and rescues, and advisory. Based in New York, working with teams anywhere.',
    studio: 'Andy Wong',
    studioSub: 'Independent iOS',
    nav: [
      { label: 'Services', href: '#services' },
      { label: 'Results', href: '#results' },
      { label: 'Process', href: '#process' },
      { label: 'FAQ', href: '#faq' },
    ],
    // The giant foil number that leads the hero, and its caption.
    hero: {
      stat: '33M',
      statSpoken: '33 million',
      caption: 'people rely on the iOS apps I ship',
      cta: 'Start a project',
      secondary: 'Explore services',
    },
    // The strip under the hero: label, value.
    facts: [
      ['Crash-free', '99.99%, up from 97%'],
      ['CI build', '1h 48m → 48m'],
      ['Experience', '7 years shipping iOS'],
      ['Stack', 'Swift · SwiftUI · UIKit'],
    ],
    clientsLabel: 'Shipped for',
    // Section headings: [kicker, plain part, italic part]. The italic part is set in the display italic.
    sections: {
      services: { kicker: '01 — Services', title: ['Four ways to ', 'work together.'], note: 'Every engagement is scoped to what you actually need and quoted on its own. No retainers you don’t use, no layers between you and the work.' },
      results: { kicker: '02 — Results', title: ['Outcomes, ', 'not output.'], note: 'A few numbers from products I’ve shipped. The same habits come with every engagement.' },
      why: { kicker: '03 — Why me', title: ['A studio ', 'of one.'], note: 'Agencies add layers. Marketplaces add roulette. You get one senior engineer who has shipped at scale, accountable for every line.' },
      process: { kicker: '04 — Process', title: ['From first email ', 'to the App Store.'] },
      faq: { kicker: '05 — FAQ', title: ['Good ', 'questions.'], note: 'Something else on your mind?', noteLink: 'Just ask.' },
    },
    labels: { idealFor: 'Ideal for', youGet: 'You get', criteria: 'Criteria' },
    // Rendered as two lines; the second is set in italic serif.
    headline: ['Senior iOS engineering,', 'without the agency.'],
    lede: 'One senior engineer, start to finish. I design, build, and ship native iOS apps for startups and product teams, with the same standards I bring to an app used by <em>33 million people</em>.',
    availability: 'Booking a limited number of projects',

    // Companies I've shipped for — set as a slow-scrolling marquee.
    clients: ['CLEAR', 'Helbiz', 'Membit', 'Lover'],

    // Real outcomes from the experience files, phrased for a client audience.
    results: [
      { value: '33M', label: 'members using a TSA-approved digital ID I led on iOS', where: 'CLEAR' },
      { value: '99.99%', from: '97%', label: 'crash-free rate after systematic stability work', where: 'CLEAR' },
      { value: '1%', from: '20%', label: 'passport-scan failure rate after the ePassport rebuild', where: 'CLEAR' },
      { value: '48m', from: '1h 48m', label: 'CI build time, rebuilt into a self-serve pipeline', where: 'CLEAR' },
      { value: '+40%', label: 'app opens after launching a new in-app product', where: 'Helbiz' },
      { value: '2', label: 'apps built from scratch as founding engineer', where: 'Lover' },
    ],

    // "Why me" comparison. Each row: [label, agency, typical freelancer, me].
    compare: {
      columns: ['Agency', 'Typical freelancer', 'Working with me'],
      rows: [
        ['Who writes the code', 'Whoever is free', 'Varies', 'A senior engineer, every line'],
        ['Production-scale experience', 'Sometimes', 'Rarely', 'Apps used by 33M people'],
        ['Owns release & App Store review', 'Extra phase', 'Often not', 'Included, end to end'],
        ['Communication', 'Through an account manager', 'Inconsistent', 'Directly with me, weekly'],
        ['Codebase you can hire onto', 'Hit or miss', 'Hit or miss', 'Documented and tested'],
      ],
    },

    process: [
      { step: 'Intro', when: 'Day 1', body: 'Send a short brief. I’ll reply within a day to say whether I’m a fit, and if I’m not, who might be.' },
      { step: 'Scope', when: 'Week 1', body: 'A 30-minute call to pin down goals, timeline, and constraints, then a written proposal with a clear quote.' },
      { step: 'Build', when: 'Weekly', body: 'Work ships in small, reviewable increments, with weekly updates and a TestFlight build you can tap through.' },
      { step: 'Handoff', when: 'Launch', body: 'Docs, a walkthrough, and a codebase your team owns outright. I can stay on call for support if you want.' },
    ],
    faq: [
      { q: 'What do you charge?', a: 'It depends on scope, so every engagement gets its own quote. Fixed-scope work is quoted as a project price, and contract or advisory work is billed by the hour or the week. Send a brief and I’ll come back with numbers.' },
      { q: 'Do you work with teams outside New York?', a: 'Yes. I work remotely and async-first, and I overlap with US time zones.' },
      { q: 'Do you do Android or web too?', a: 'iOS is my specialty and where I add the most value. I’m comfortable working alongside Android, web, and backend engineers, and I’ve built the APIs my apps talk to.' },
      { q: 'Will you sign an NDA?', a: 'Of course. Send it over with your brief.' },
      { q: 'Who owns the code?', a: 'You do. All code and IP transfer to you on payment.' },
    ],
    contact: {
      // Two lines; the second is set in italic serif.
      heading: ['Have something', 'worth building?'],
      kicker: '06 — Start a project',
      cta: 'Send a brief',
      copy: 'Copy email address',
      body: 'Send a short brief. The button opens an email with the questions already filled in, so answer what you can and I’ll take it from there.',
      note: 'Usually replies within a day',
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

/**
 * The home page (/): split hero with the credential card, featured work,
 * "two ways to work with me" and the about block. Repeating content (metrics,
 * experience, skills, writing, services) still comes from src/content/.
 */
export const home = {
  availability: 'Now booking · full-time & select freelance',
  headline: { before: 'Apps that', accent: '33 million', after: 'people rely on.' },
  lede: 'I’m Andy Wong, a senior iOS engineer in New York. Seven years taking products from idea to App Store; today, digital identity at CLEAR, at airport-security scale.',
  ledeShort: 'Andy Wong, senior iOS engineer in New York. Digital identity at CLEAR, at airport-security scale.',

  // The credential card. Front is the hero object; the back (flip) lists real contact links.
  credential: {
    number: 'Credential · Nº 0033M',
    verified: '✓ Verified · ships',
    mrz: ['P<IOS<WONG<<ANDY<<<<<<<<<<<<<<<<<<<<<<<<', '0033M99997<NYC<SWIFTUI<<<<<<<<<<<<<<<<<<<<'],
    backLabel: 'Contact · issued by Andy Wong',
    valid: 'This card is valid for: full-time roles · freelance iOS · coffee chats about Swift',
  },

  work: {
    kicker: '01 — Selected work',
    // `id` is a project in src/content/projects. `result` is a real outcome from that project's
    // text or from the experience files. The first entry is the lead plate.
    featured: [
      { id: 'clear', place: 'CLEAR · 2021 — present', tags: ['33M members', 'TSA-approved', 'PII-compliant'], cta: 'Read the case study' },
      { id: 'clear-epassport', title: 'ePassport scanning', stack: 'Swift · cross-platform', result: 'Scan failures 20% → 1%' },
      { id: 'clear-release-pipeline', title: 'Release pipeline', stack: 'GitHub Actions · CI/CD', result: 'CI build 1h 48m → 48m' },
      { id: 'helbiz-kitchen', title: 'Helbiz Kitchen', stack: 'Swift · Foursquare SDK', result: 'Retention +30%, opens +40%' },
      { id: 'membit', title: 'Membit AR', stack: 'ARKit', result: 'Hudson Yards activation' },
    ],
  },

  engage: {
    kicker: '02 — Engagements',
    fullTime: {
      label: 'I · Full-time',
      title: 'Join your team.',
      body: 'Looking for a senior iOS engineer who owns outcomes, not tickets? I led the iOS workstream for a credential used by 33 million people.',
      rows: [
        ['Roles', 'Senior / Staff iOS'],
        ['Strengths', 'SwiftUI architecture, CI/CD, mentoring'],
        ['Where', 'New York · remote-friendly'],
      ],
    },
    independent: {
      label: 'II · Independent iOS',
      title: 'Engage me directly.',
      body: 'Senior iOS engineering without the agency. Every engagement is quoted per project, with weekly updates and a clean handoff.',
    },
  },

  about: {
    kicker: '03 — About',
    quote: 'Crash rates, build times, and codebases the next engineer can pick up. That’s what I care about.',
    body: 'Founding engineer at Lover. ARKit at Membit. A food-delivery launch at Helbiz. Now senior iOS at CLEAR, leading workstreams on digital identity.',
    // TODO(content): drop a real portrait at src/assets/images/portrait.jpg and pass it to the
    // picture slot in pages/index.astro. Until then the slot renders a token-styled placeholder.
    portraitAlt: 'Portrait of Andy Wong',
  },

  contact: { kicker: '04 — Contact', heading: ['Let’s build something', 'worth trusting.'] },
} as const;
