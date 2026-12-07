import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;
export type Note = CollectionEntry<'notes'>;
export type Project = CollectionEntry<'projects'>;

// Drafts show up while writing locally and are left out of the published site.
const visible = (entry: { data: { draft: boolean } }) =>
  import.meta.env.DEV || !entry.data.draft;

const newestFirst = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.getTime() - a.data.date.getTime();

export async function getPosts(): Promise<Post[]> {
  return (await getCollection('blog', visible)).sort(newestFirst);
}

export async function getNotes(): Promise<Note[]> {
  return (await getCollection('notes', visible)).sort(newestFirst);
}

const statusOrder = { active: 0, shipped: 1, paused: 2, archived: 3 } as const;

export async function getProjects(): Promise<Project[]> {
  return (await getCollection('projects', visible)).sort(
    (a, b) =>
      statusOrder[a.data.status] - statusOrder[b.data.status] ||
      b.data.started.getTime() - a.data.started.getTime(),
  );
}

export const tagSlug = (tag: string) =>
  tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export type Tagged =
  | { kind: 'post'; entry: Post }
  | { kind: 'note'; entry: Note };

/** Every tag used by a post or a note, with what carries it, newest first. */
export async function getTags(): Promise<
  { slug: string; label: string; items: Tagged[] }[]
> {
  const all: Tagged[] = [
    ...(await getPosts()).map((entry) => ({ kind: 'post' as const, entry })),
    ...(await getNotes()).map((entry) => ({ kind: 'note' as const, entry })),
  ].sort((a, b) => newestFirst(a.entry, b.entry));

  const byTag = new Map<string, { slug: string; label: string; items: Tagged[] }>();
  for (const item of all) {
    for (const label of item.entry.data.tags) {
      const slug = tagSlug(label);
      if (!byTag.has(slug)) byTag.set(slug, { slug, label, items: [] });
      byTag.get(slug)!.items.push(item);
    }
  }
  return [...byTag.values()].sort(
    (a, b) => b.items.length - a.items.length || a.label.localeCompare(b.label),
  );
}

export function readingTime(body: string | undefined): string {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}

export const postHref = (post: Post) => `/blog/${post.id}/`;
export const noteHref = (note: Note) => `/notes/${note.id}/`;
export const projectHref = (project: Project) => `/projects/${project.id}/`;
