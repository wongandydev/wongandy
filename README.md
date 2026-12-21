# wongandy.com

My personal site — a content-driven portfolio built with [Astro](https://astro.build).

**Live:** [wongandy.com](https://wongandy.com)

## Layout

The whole site lives in [`site/`](site/); the repo root holds only the deploy
workflow and this README.

```text
site/
├── public/            # served as-is (CNAME, Resume.pdf, favicons)
│   └── aquaen/        # legal + support pages for the Aquaen iOS app (see below)
└── src/
    ├── config.ts      # identity, copy, contact, nav, analytics
    ├── content/       # the file-based content layer (see below)
    ├── components/    # Astro components
    ├── demos/         # in-page project emulations
    ├── layouts/       # Base.astro
    ├── lib/           # shared project sorting and date formatting
    ├── pages/         # index, hire and the projects pages
    ├── scripts/       # browser code for the binder and demos
    └── styles/        # tokens.css, themes.css (the three skins), per-page CSS
```

## Editing content

Every repeating section is driven by a directory of files — drop a new file in
and the section fills itself in, no code changes:

| Directory                     | Drives                      |
| :---------------------------- | :-------------------------- |
| `src/content/experience/*.md` | the work timeline           |
| `src/content/projects/*.md`   | the binder at `/projects/`  |
| `src/content/writing/*.md`    | writing / "elsewhere" links |
| `src/content/skills/*.json`   | the toolchain groups        |
| `src/content/metrics/*.json`  | the headline career metrics |
| `src/content/services/*.md`   | the offerings on `/hire`    |

Schemas — and what each frontmatter field does — are documented inline in
`site/src/content.config.ts`. One-off copy (hero, contact, nav,
and the `/hire` page's hero, results, comparison, process, FAQ
and brief template) lives in `site/src/config.ts`.

Every page shares one set of tokens. `src/styles/themes.css` holds one block
of CSS variables per skin, `tokens.css` holds type and spacing, and components
read only those variables. A visitor gets a random skin that is kept for 24
hours; `?theme=` (emerald, bordeaux, graphite) pins one and `?type=` (soft,
engraved) overrides the fonts. Pinned visits are left out of analytics.

Analytics is off until you set `site.analytics` in `src/config.ts`.

A project becomes a case study at `/projects/<id>/` when its file has a
`caseStudy` block. Missing pieces show as marked placeholders.

To swap the résumé, replace `site/public/Resume.pdf`.

## Project pages and demos

Each file in `src/content/projects/` is one page of the binder, ordered by
when it ended (latest first). A project is filed under the year of its `end`,
or of its `start` if it has no `end`; `end: present` files it under "now".
Only `title` and `start` are required:

```yaml
title: My App
start: "2024-03"          # "YYYY" or "YYYY-MM", in quotes
end: present              # optional
category: personal        # work | client | personal
cover: ../../assets/images/my-app.png
links:                    # the first one is the main button
  - { label: App Store, url: "https://apps.apple.com/..." }
```

Add a `demo` to put a run button under the cover. Nothing is loaded until a
visitor presses it, and turning the page stops it.

| `kind`    | Use it for                                          | Needs                                  |
| :-------- | :-------------------------------------------------- | :------------------------------------- |
| `screens` | screenshots and GIF recordings                      | `screens: [{ src, alt }]`              |
| `video`   | a video file                                        | `src: /demos/x.mp4` (in `public/`)     |
| `embed`   | a browser simulator, hosted web build, video player | `src:` an `https` URL or a site path   |
| `app`     | an emulation written for this site                  | `module: x` for `src/demos/x.ts`       |

All kinds accept `label` (button text) and `frame` (`phone`, the default, or
`wide`). For `app`, start from `src/demos/_template.ts`.

## Aquaen legal and support pages

`site/public/aquaen/` holds the Privacy Policy, Terms of Use, and Support page for
the Aquaen iOS app. They are plain HTML copied verbatim into the build — no Astro
layout, no shared styles — so they stay stable even if this site is redesigned.

| File                              | Live URL                                 | Used as                       |
| :-------------------------------- | :--------------------------------------- | :---------------------------- |
| `site/public/aquaen/privacy.html` | https://wongandy.com/aquaen/privacy.html | App Store Privacy Policy URL  |
| `site/public/aquaen/terms.html`   | https://wongandy.com/aquaen/terms.html   | EULA, linked from the paywall |
| `site/public/aquaen/support.html` | https://wongandy.com/aquaen/support.html | App Store Support URL         |

**These URLs are submitted to App Store Connect**, and the two legal ones are also
hardcoded in the app (`PaywallView.swift`, `legalSection`). Apple re-checks them on
every review, so treat them as permanent: don't rename, move, or delete these files
without updating App Store Connect — and, for the legal pages, shipping an app
update first. This repo is the source of truth for the content; the Aquaen repo
only points here (`docs/legal/README.md`).

## Running locally

Requires Node >= 22.12.

```sh
cd site
npm install
npm run dev      # http://localhost:4321
npm run build    # production build to site/dist/
npm run preview  # serve the build
```

## Deploying

Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which builds `site/` and publishes it to GitHub Pages. There is no `gh-pages`
branch — Pages uses GitHub Actions as its source. The custom domain comes from
`site/public/CNAME`.
