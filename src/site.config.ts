// Everything that says who this site belongs to lives here.
export const site = {
  name: 'Sakthi Saravanan',
  shortName: 'Sakthi',
  // Used for the browser tab, share previews and the feed.
  description:
    'Blog posts, working notes and projects by Sakthi Saravanan.',
  // The line under the greeting on the home page.
  intro:
    'I build software in Noida and work at SquadStack. This is where I write things down: longer pieces on the blog, shorter working notes, and the projects I keep coming back to.',
  location: 'Noida, India',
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
