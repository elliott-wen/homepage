// Site content, generated at build time from the files in content/ (see scripts/content.mjs).
// Post bodies are separate chunks, downloaded only when a post is opened.
import { site, profile, publications, posts, loaders } from 'virtual:content';

export { site, profile, publications, posts };

export const findPost = (slug) => posts.find((p) => p.slug === slug);

const cache = new Map();
export function loadPost(slug) {
  if (!loaders[slug]) return Promise.reject(new Error(`No post "${slug}"`));
  if (!cache.has(slug)) {
    const p = loaders[slug]().then((m) => m.default);
    p.catch(() => cache.delete(slug)); // allow a retry
    cache.set(slug, p);
  }
  return cache.get(slug);
}
