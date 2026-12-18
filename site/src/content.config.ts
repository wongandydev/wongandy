import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * The content layer.
 *
 * Every section of the site is driven by a directory of files — drop a new
 * file in, and the corresponding section fills itself in. No code changes.
 *
 *   src/content/experience/*.md   → the "version history" work timeline
 *   src/content/projects/*.md     → the project binder at /projects/
 *   src/content/writing/*.md      → writing / around-the-internet links
 *   src/content/skills/*.json     → the toolchain groups
 *   src/content/metrics/*.json    → the headline career metrics
 *   src/content/services/*.md     → the freelance offerings on /hire
 */

// ── Experience ────────────────────────────────────────────────────────────
// One file per role. Frontmatter holds the structured fields; the Markdown
// body holds the bullet list. In bullets, use **bold** for emphasis and
// `backticks` for metric deltas (e.g. `97% → 99.99%`) — the CSS styles them.
const experience = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/experience' }),
  schema: z.object({
    company: z.string(),
    role: z.string(),
    dateRange: z.string(),
    location: z.string().optional(),
    // Label shown in the release "pill" — e.g. "current release", "2021".
    versionLabel: z.string(),
    // The single current role is highlighted (mint pill); the rest are archived.
    current: z.boolean().default(false),
    // Higher = more recent. Controls ordering (newest first).
    order: z.number(),
  }),
});

type ImageFunction = SchemaContext['image'];

// ── Projects ──────────────────────────────────────────────────────────────
// One file per project = one page in the binder at /projects/. Body is the
// description (Markdown). Pages are ordered by `start`, newest first.

// Quote these in frontmatter: an unquoted 2017 parses as a number.
const yearMonth = z
  .string()
  .regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'Use "YYYY" or "YYYY-MM", in quotes');

// An outbound link. `url` is absolute, or a path on this site.
const projectLink = z.object({
  label: z.string(),
  url: z.string().regex(/^(https?:\/\/|\/)/, 'Use an http(s) URL or a /path'),
});

// A project's optional demo, run in a frame on its page. Pick one `kind`.
const assetUrl = z.string().regex(/^(https:\/\/|\/)/, 'Use an https URL or a /path');
const demoOptions = {
  // Button text.
  label: z.string().optional(),
  // Shape of the frame the demo runs in.
  frame: z.enum(['phone', 'wide']).default('phone'),
};
const projectDemo = (image: ImageFunction) =>
  z.discriminatedUnion('kind', [
    // Screenshots or GIF recordings kept in src/assets/.
    z.object({
      kind: z.literal('screens'),
      screens: z.array(z.object({ src: image(), alt: z.string() })).min(1),
      ...demoOptions,
    }),
    // A video file: put it in public/demos/ and give the /demos/… path.
    z.object({ kind: z.literal('video'), src: assetUrl, poster: assetUrl.optional(), ...demoOptions }),
    // An iframe: an in-browser simulator, a hosted web build, a video player.
    z.object({ kind: z.literal('embed'), src: assetUrl, ...demoOptions }),
    // An emulation written for this site, in src/demos/<module>.ts.
    z.object({ kind: z.literal('app'), module: z.string(), ...demoOptions }),
  ]);

// A project becomes a full case study at /projects/<id>/ when its file has a
// `caseStudy` block. Everything is optional except the lede: a missing piece
// renders as a marked TODO placeholder (data-placeholder) rather than vanishing,
// so unfinished copy and screenshots are easy to spot and grep for.
// The project's Markdown body is the overview; role, dates and tech come from
// the project's own fields above.
const caseStudy = (image: ImageFunction) =>
  z.object({
    // One or two sentences under the title.
    lede: z.string(),
    // The "Impact" cell of the facts strip, e.g. "33M members".
    impact: z.string().optional(),
    // The hero screenshot, shown under the title.
    hero: z.object({ src: image(), alt: z.string() }).optional(),
    // "The challenge" section.
    challenge: z.string().optional(),
    // "What I did": one line each.
    did: z.array(z.string()).default([]),
    // One decision worth explaining, and why. Shown under "What I did".
    decision: z.string().optional(),
    // Screenshots shown in a gallery after "What I did".
    screens: z.array(z.object({ src: image(), alt: z.string(), caption: z.string().optional() })).default([]),
    // The headline numbers of "Outcome". Only facts that are in the project file or experience.
    outcomes: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    // Ids of other projects to link to under "Related work".
    related: z.array(z.string()).default([]),
  });

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      start: yearMonth,
      // Omit for a one-off date; 'present' for ongoing work.
      // The timeline orders and groups projects by this, falling back to start.
      end: z.union([yearMonth, z.literal('present')]).optional(),
      category: z.enum(['work', 'client', 'personal']).default('personal'),
      role: z.string().optional(),
      // Without a cover, the page draws a typographic one from the title.
      cover: image().optional(),
      coverAlt: z.string().default(''),
      // The first link is the primary button.
      links: z.array(projectLink).default([]),
      // Small caveat under the links, e.g. "No longer on the App Store."
      note: z.string().optional(),
      tech: z.array(z.string()).default([]),
      demo: projectDemo(image).optional(),
      caseStudy: caseStudy(image).optional(),
    }),
});

// ── Writing / elsewhere ───────────────────────────────────────────────────
const writing = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    url: z.string().url(),
    // e.g. "GitHub", "LinkedIn", "Medium" — small label / source.
    source: z.string().optional(),
    order: z.number().default(0),
  }),
});

// ── Skills (toolchain groups) ─────────────────────────────────────────────
// One JSON file per group: { "title": "platform", "order": 1, "items": [...] }
const skills = defineCollection({
  loader: glob({ pattern: '**/[^_]*.json', base: './src/content/skills' }),
  schema: z.object({
    title: z.string(),
    order: z.number().default(0),
    items: z.array(z.string()),
  }),
});

// ── Metrics (headline numbers) ────────────────────────────────────────────
// One JSON file per metric: { "value": "33M", "label": "...", "order": 1 }
const metrics = defineCollection({
  loader: glob({ pattern: '**/[^_]*.json', base: './src/content/metrics' }),
  schema: z.object({
    value: z.string(),
    label: z.string(),
    order: z.number().default(0),
  }),
});

// ── Services (the /hire page) ─────────────────────────────────────────────
// One file per freelance offering. Frontmatter holds the card's structured
// fields; the Markdown body is the one-paragraph pitch.
const services = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    // Short mono label above the title — e.g. "fixed scope", "retainer".
    engagement: z.string(),
    // One line: who this is for.
    idealFor: z.string(),
    // What the client walks away with.
    deliverables: z.array(z.string()).default([]),
    order: z.number().default(0),
  }),
});

export const collections = { experience, projects, writing, skills, metrics, services };
