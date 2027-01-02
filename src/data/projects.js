export const projects = [];

export function getPublishedProjects(list = projects) {
  return list.filter((project) => project.published === true);
}

export function findPublishedProject(slug, list = projects) {
  return list.find((project) => project.published === true && project.slug === slug);
}
