export const projects = [];

export function getPublishedProjects(list = projects) {
  return list.filter((project) => project.published !== false);
}

export function findPublishedProject(slug, list = projects) {
  return list.find((project) => project.published !== false && project.slug === slug);
}
