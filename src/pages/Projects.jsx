import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPublishedProjects } from '../data/projects';
import { socials } from '../data/socials';

const github = socials.find((social) => social.label === 'github');

export default function Projects() {
  return (
    <section className="page-shell archive-page">
      <p className="meta">portfolio</p>
      <h1 className="page-title mt-4">projects</h1>
      <ProjectPlaceholder />
    </section>
  );
}

export function ProjectPlaceholder() {
  const published = getPublishedProjects();

  if (!published.length) {
    return (
      <>
        <p className="about-copy">I'm putting together a new selection of my work. In the meantime, you can browse my code on GitHub.</p>
        <a className="work-action soft-link" href={github.href} target="_blank" rel="noopener noreferrer">
          @{github.value} <ArrowUpRight aria-hidden="true" />
        </a>
      </>
    );
  }

  return (
    <div className="mt-5 grid gap-5">
      {published.map((project) => (
        <article key={project.slug} className="glass content-card">
          <p className="muted text-sm">
            {[project.year, project.category, project.status].filter(Boolean).join(' · ')}
          </p>
          <Link
            className="soft-link mt-3 flex items-start justify-between gap-4"
            to={`/projects/${project.slug}`}
          >
            <strong className="text-2xl font-semibold">{project.name}</strong>
            <ArrowUpRight className="mt-1 h-4 w-4 shrink-0" />
          </Link>
          <p className="muted mt-3 leading-7">{project.summary}</p>
          {project.techStack?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span key={tech} className="chip">{tech}</span>
              ))}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
