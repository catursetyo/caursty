export const posts = [];

export function getPublishedPosts(list = posts) {
  return list.filter((post) => post.published === true);
}

export function findPublishedPost(slug, list = posts) {
  return list.find((post) => post.published === true && post.slug === slug);
}
