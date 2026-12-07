#!/usr/bin/env node
// Start a new post, note or project:
//
//   npm run new post "Title of the post"
//   npm run new note "Title of the note"
//   npm run new project "Name of the project"
//
// It writes a Markdown file with the right front matter, marked as a draft.

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [kind, ...words] = process.argv.slice(2);
const title = words.join(' ').trim();

const today = new Date();
const date = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
].join('-');

const quote = (text) => JSON.stringify(text);

const kinds = {
  post: {
    dir: 'blog',
    frontmatter: () => [
      `title: ${quote(title)}`,
      `description: ""  # one or two sentences, shown in lists and share previews`,
      `date: ${date}`,
      `tags: []`,
      `# tweet: https://x.com/you/status/123  # adds a "Discuss on X" link at the end`,
      `draft: true`,
    ],
  },
  note: {
    dir: 'notes',
    frontmatter: () => [
      `title: ${quote(title)}`,
      `date: ${date}`,
      `tags: []`,
      `# tweet: https://x.com/you/status/123  # adds a "Discuss on X" link at the end`,
      `draft: true`,
    ],
  },
  project: {
    dir: 'projects',
    frontmatter: () => [
      `title: ${quote(title)}`,
      `tagline: ""  # one line saying what it is`,
      `status: active  # active, shipped, paused or archived`,
      `started: ${date}`,
      `stack: []`,
      `# repo: https://github.com/you/project`,
      `# url: https://project.example`,
      `# cover: ../../assets/projects/screenshot.png`,
      `# coverAlt: What the screenshot shows.`,
      `featured: false  # true puts it on the home page`,
      `draft: true`,
    ],
  },
};

if (!kinds[kind] || !title) {
  console.error('Usage: npm run new <post|note|project> "Title"');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[’']/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

if (!slug) {
  console.error(`Could not make a file name from the title ${quote(title)}.`);
  process.exit(1);
}

const file = join(root, 'src', 'content', kinds[kind].dir, `${slug}.md`);
if (existsSync(file)) {
  console.error(`${relative(root, file)} already exists.`);
  process.exit(1);
}

mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, `---\n${kinds[kind].frontmatter().join('\n')}\n---\n\n`);

console.log(`Created ${relative(root, file)}`);
console.log('It is a draft: visible with `npm run dev`, left out of the published site.');
console.log('Remove `draft: true` when it is ready.');
