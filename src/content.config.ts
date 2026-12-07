import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tags = z.array(z.string()).default([]);

// Optional link to the tweet about a post or note. Shown at the end as a place to reply.
const tweet = z
  .url()
  .refine((url) => /^https:\/\/(www\.)?(x|twitter)\.com\//.test(url), {
    message: 'tweet must be a link on x.com or twitter.com',
  })
  .optional();

// Long-form writing. One file per post in src/content/blog/.
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags,
    tweet,
    draft: z.boolean().default(false),
  }),
});

// Short working notes. One file per note in src/content/notes/.
const notes = defineCollection({
  loader: glob({ base: './src/content/notes', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags,
    tweet,
    draft: z.boolean().default(false),
  }),
});

// Things being built. One file per project in src/content/projects/.
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      tagline: z.string(),
      status: z.enum(['active', 'shipped', 'paused', 'archived']),
      started: z.coerce.date(),
      stack: z.array(z.string()).default([]),
      repo: z.url().optional(),
      url: z.url().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

export const collections = { blog, notes, projects };
