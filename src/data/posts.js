export const posts = [];

export function getPublishedPosts(list = posts) {
  return list.filter((post) => post.published);
}

export function findPublishedPost(slug, list = posts) {
  return list.find((post) => post.published && post.slug === slug);
}
