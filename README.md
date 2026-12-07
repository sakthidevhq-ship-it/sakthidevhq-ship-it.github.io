# Sakthi's site

A personal site with a blog, short notes and a projects showcase. It is a static
site built with [Astro](https://astro.build): every post, note and project is a
Markdown file, and the build turns them into plain HTML.

## Run it

```bash
npm install
npm run dev        # http://localhost:4747, reloads as you type, shows drafts
```

```bash
npm run build      # writes the finished site to dist/ and builds the search index
npm run preview    # serves dist/ the way a host would
npm run check      # type-checks the templates
```

Search only works after `npm run build`, because that is when the index is made.

## Write something

```bash
npm run new post "Title of the post"
npm run new note "Title of the note"
npm run new project "Name of the project"
```

Each command creates a Markdown file with the right header, marked `draft: true`.
Drafts appear in `npm run dev` and are left out of the published site. Delete the
`draft` line when it is ready.

| What | Where | For |
|---|---|---|
| Blog posts | `src/content/blog/` | Longer pieces. Needs a `description`. |
| Notes | `src/content/notes/` | Short findings. Title, date and tags only. |
| Projects | `src/content/projects/` | Things you build. Set `featured: true` to show one on the home page. |
| About page | `src/pages/about.md` | Plain Markdown. |

To cite a tweet about a post or note, add `tweet: https://x.com/you/status/…` to its
header. A “Discuss this post on X” link then appears at the end. Leave it out and
nothing shows.

The file name becomes the address: `src/content/blog/my-post.md` is published at
`/blog/my-post/`.

Images for a post go next to it or in `src/assets/`, and are linked with a
relative path such as `![What it shows](../../assets/diagram.png)`. They are
resized and compressed during the build.

## Make it yours

- `src/site.config.ts` holds your name, the menu and the links in the footer.
- The introduction on the home page is at the top of `src/pages/index.astro`.
- `src/styles/global.css` starts with the colours and fonts. Both light and dark
  values sit on the same line.
- `public/og.png` is the picture shown when a link is shared. Change the text in
  `scripts/og.mjs` and run `node scripts/og.mjs` to redraw it.

## Publish it

The build needs to know the site's public address, for the feed, the sitemap and
share previews. Set it as `SITE_URL` wherever the site is built.

**GitHub Pages.** `.github/workflows/deploy.yml` builds and publishes on every
push to `main`. In the repository, open Settings → Pages and set the source to
"GitHub Actions". The address is picked up automatically; to use a custom domain,
add a repository variable named `SITE_URL`. The site expects to live at the root
of its domain, so use a custom domain or a repository named
`<username>.github.io`.

**Any other static host** (Cloudflare Pages, Netlify, Vercel): build command
`npm run build`, output folder `dist`, and an environment variable `SITE_URL`.

## What is included

- Blog, notes, projects and tag pages, each with its own address
- Full-text search ([Pagefind](https://pagefind.app)), built at deploy time, no server
- RSS feed at `/rss.xml`, sitemap, and share previews
- Light and dark themes that follow the system, with a switch that is remembered
- Self-hosted fonts, syntax-highlighted code, and optimised images
