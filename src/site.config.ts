// Everything that says who this site belongs to lives here.
// The introduction on the home page is in src/pages/index.astro.
export const site = {
  name: 'Sakthi Saravanan',
  // Used for share previews and the feed.
  description: 'Blog posts, notes and projects by Sakthi Saravanan.',
  links: [
    { label: 'GitHub', href: 'https://github.com/sakthi535squad' },
  ],
  nav: [
    { label: 'Blog', href: '/blog/' },
    { label: 'Notes', href: '/notes/' },
    { label: 'Projects', href: '/projects/' },
    { label: 'About', href: '/about/' },
  ],
} as const;
