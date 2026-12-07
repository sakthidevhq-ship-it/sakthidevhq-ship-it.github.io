import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getNotes, getPosts, noteHref, postHref } from '../lib/content';
import { site } from '../site.config';

// One feed for everything: posts and notes together, newest first.
export async function GET(context: APIContext) {
  const posts = (await getPosts()).map((post) => ({
    title: post.data.title,
    description: post.data.description,
    pubDate: post.data.date,
    link: postHref(post),
    categories: post.data.tags,
  }));

  const notes = (await getNotes()).map((note) => ({
    title: note.data.title,
    pubDate: note.data.date,
    link: noteHref(note),
    categories: ['note', ...note.data.tags],
  }));

  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    items: [...posts, ...notes].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime()),
  });
}
