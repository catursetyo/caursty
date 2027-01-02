import { getPublishedPosts } from '../data/posts.js';
import { getPublishedProjects } from '../data/projects.js';

export const publicRoutes = [
  '/', '/projects', '/blog', '/contact',
  ...getPublishedProjects().map(({ slug }) => `/projects/${slug}`),
  ...getPublishedPosts().map(({ slug }) => `/blog/${slug}`),
];

export function canonicalUrl(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const route = publicRoutes.find((item) => item.toLowerCase() === path.toLowerCase());
  return route ? `https://caursty.space${route}` : null;
}
