export const sections = [
  { id: 'about', label: 'about me' },
  { id: 'projects', label: 'projects' },
  { id: 'experience', label: 'experience' },
  { id: 'achievements', label: 'achievements' },
  { id: 'blog', label: 'blog' },
  { id: 'guestbook', label: 'guestbook' },
  { id: 'contact', label: 'contact' },
  { id: 'credits', label: 'credits' },
];

export function sectionFromHash(hash) {
  const id = String(hash ?? '').replace(/^#/, '');
  if (id === 'work') return 'projects';
  return sections.find((section) => section.id === id)?.id;
}
