# ChR 平面誌

A Traditional Chinese field journal at <https://vkcharon.github.io/>. The homepage links to the [index](https://vkcharon.github.io/posts/), where articles and case studies are searched together, and to the [author](https://vkcharon.github.io/about/). The former portfolio address `/projects/` forwards to that index; every article and case-study permalink is unchanged.

## Repository analysis

The starting checkout contained only `README.md`. Pages was already enabled for `main` at `/` without a custom domain. No article database or article URLs needed migration. The `journal` branch contains a clean launch snapshot. `main` publishes the editable site and keeps unrelated repository files untouched. A Jekyll allowlist prevents those unrelated files from entering the published site.

## Recommended architecture

GitHub Pages' native Jekyll build fits this repository better than introducing an Astro build and a second deployment pipeline. Markdown and Liquid generate standalone HTML and a sitemap. The reader needs no account, token, server, or JavaScript framework. JavaScript progressively adds local search, a heading-linked table of contents and a persistent theme control. The theme control is drawn as Malevich's Black Square (ink canvas, paper square: a black ground with a white square in Canvas, the original painting in Graphite) and keeps an accessible name and pressed state. Graphite is the first-visit theme; Canvas is opt-in. Navigation, posts and project pages remain usable without scripting.

The header's mark and the imprint 維/卡戎 are one home link with a single tab stop; the navigation (文章, 關於) follows it on the left on every page, the current page marked by the persona 6px square, and the Black Square theme control stands alone on the right. The header stays pinned: it slides away while scrolling down and returns on the first scroll up, at the top of the page, or when focus enters it. The homepage shows only the Hero. From 960px wide its copy sits on the left and the composition plate runs from the header to the fold and off the right edge; on narrower screens the plate follows the copy and bleeds to both edges. The plate keeps moving along the −12° axis: the slab thrusts right with its two echoes trailing a beat behind, the square and the disc are pushed after it, and all settle back (paused off screen, still with reduced motion). On the first view in a tab the planes slide in, then the masthead plays once: 平 holds, 面誌 is drawn out to its right, then Field Notes drops out beneath (skipped with reduced motion or without JavaScript). Every page except the 404 hides its scrollbars; wheel, touch and keyboard scrolling still work. The index, articles, case studies and About open with the same page head on the page's left edge, with no eyebrow; a dek follows the title everywhere but on the index; reading pages keep one 640px column. Articles and case studies carry a table of contents, above the text and, from 960px, to the left of it; About has none. Category and issue sit in an article's date line as Tags. Moving between any two pages, the homepage included, a persona plane cuts across along the −12° axis and gives way to the next page (a cross-document view transition; an ordinary navigation with reduced motion or where unsupported). The footer is one low, centred column: outbound links, then ChR 維/卡戎. The header and main area fill the first screen, so the footer starts below the fold; its content slides in once the reader scrolls to the end (fade only with reduced motion, always visible without JavaScript). Header and footer side insets are 16px, then 32px from 640px wide and 85px from 1200px wide; the main column never has a smaller margin. Keyboard focus follows Material Web's `md-focus-ring` (a 3px ring 2px outside the control that grows to 8px and settles; static with reduced motion) in the design system's focus colour. Native CSS uses [Material Web's MD3 token roles](https://github.com/material-components/material-web/tree/main/docs/theming) with the site's palette and typefaces; no runtime component library is needed.

## Folder structure

```text
_config.yml           Site metadata, routes, collections and plugins
_layouts/             Page shell and shared reading layout
components/           Reusable article card and reading-time estimate
_posts/               Dated Markdown articles → /posts/<slug>/
_projects/            Markdown case studies → /projects/<name>/
about/index.md        Biography, practice areas and contact
posts/index.html      Shared index: search and category across articles and case studies
projects/index.html   Forwarding page from the former portfolio address
assets/               Site CSS, JavaScript, fonts, favicon and share image
scripts/check.py      Offline check of generated routes, links and metadata
index.html            Homepage
404.html              Not-found page
robots.txt            Crawler entry point
Gemfile, Gemfile.lock Local preview dependencies
```

## Implementation steps

1. Retain the domain and native publishing method; introduce an explicit homepage in place of the README fallback.
2. Render the shell, typography, two themes, geometric artwork and reading layout using site-specific CSS. Only public, newly implemented site assets belong in Git.
3. Generate indexes and discovery metadata from articles and case studies. Article dates, labels and descriptions have a single source of truth.
4. Enhance the static archive with URL-addressable search and filters: a query and one category across articles and case studies. The query also matches tags: an article's tags link to it, and older `?tag=` addresses are read into it. Categories are links (the design system's rule for clickable categories) whose addresses describe the state they lead to; script applies them in place. One clear control resets everything, and the empty state offers the same reset. Check keyboard interactions, mobile reflow, restored filters, the no-JavaScript reading path, sitemap coverage and canonical links.
5. Push site changes to `main`. Check the **Pages build and deployment** result before treating the work as published.

## Files created and modified

The site source and local build files in the tree above are new. Also new: `.gitignore` and the two open-font licenses under `assets/fonts/`. This guide is `SITE.md` on `main` so deployment does not overwrite the existing README. `_site/` is generated, not committed. GitHub provides the Pages workflow; no custom `.github/workflows` file or deployment secret is required.

## Complete source code

The individual files in this repository are the complete editable sources. To export them, including the binary font subsets and 1200×630 social image:

```sh
git archive --format=zip --output=../chr-site-source.zip HEAD -- .gitignore _config.yml _layouts components _posts _projects about posts projects assets scripts index.html 404.html robots.txt Gemfile Gemfile.lock SITE.md
```

## Deployment guide

Use **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**. Publish new Markdown articles on `main`. Every accepted push to this branch triggers the managed build. Check the `github-pages` deployment in Actions. Do not upload `_site/`, the local dependency directory or design reference archives. New static asset filenames must be allowed explicitly under `include` in `_config.yml`; post and project Markdown need no such changes. If moving to a project-site URL later, update `url` and `baseurl` first.

**Local preview** (Ruby 3.3, Bundler, compiler for native gems):

```sh
bundle config set --local path vendor/bundle
bundle install
JEKYLL_ENV=production bundle exec jekyll build
python3 scripts/check.py
bundle exec jekyll serve --host 127.0.0.1
```

Open `http://127.0.0.1:4000/`. For a regression, restore the affected site files from the last good edition and push the fix on `main`; retain the `_config.yml` publication allowlist so non-site files stay out of Pages. Do not rewrite history.

### Publish an article

Create `_posts/YYYY-MM-DD-stable-slug.md`. The filename controls the permanent address; changing the title need not change inbound links.

```yaml
---
title: 一張紙的兩面
description: 一兩句可以獨立閱讀的摘要。
date: 2026-11-20 04:00:00 +0000
categories: [構成]
tags: [CSS, 排版]
serial: "04"
---
```

Write the body below the front matter. Use `##`/`###` headings for the TOC, a single category per post and short tags. Reading time is a character-based estimate for Chinese prose. Optional `cover` and `cover_alt` fields replace the category motif; author small 16:9 WebP/AVIF thumbnails. Use meaningful alt text for informative images (empty for decorative ones). For body images supply intrinsic `width` and `height` and `loading="lazy"` below the fold.

### Publish a case study

Copy a Markdown file in `_projects/`. Set `title`, `description`, `date`, one of the article `categories`, a quoted two-digit `serial`, `stack` (searched like tags), and `repository_link` pointing at the case's public source. The filename becomes the case-study slug. Experience and contact details are edited separately in `about/index.md`.

## Future enhancements

Keep the archive server-rendered while it is small. If the HTML grows substantially, paginate first, then load a generated full-text index on search intent. Re-run mobile Lighthouse after changing fonts or adding covers; keep first-viewport artwork free of large image downloads. Confirm real Core Web Vitals with field data once traffic is sufficient—lab scores alone cannot establish them.
