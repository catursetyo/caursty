import { ArrowUpRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { findPublishedProject } from '../data/projects';

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = findPublishedProject(slug);

  if (!project) {
    return (
      <section className="page-shell archive-page">
        <p className="meta">projects / 404</p>
        <h1 className="page-title mt-4">Project not found.</h1>
        <p className="muted mt-6">This project case study is not published yet or has moved.</p>
        <Link className="work-action soft-link" to="/projects">
          back to projects <ArrowUpRight aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return (
    <article className="page-shell max-w-3xl">
      <Link className="soft-link muted" to="/projects">Back</Link>
      <p className="meta mt-10">
        {[project.year, project.category, project.status].filter(Boolean).join(' · ')}
      </p>
      <h1 className="mt-4 text-4xl font-bold leading-tight md:text-6xl">{project.name}</h1>
      <p className="muted mt-5 text-lg leading-8">{project.summary}</p>

      {project.techStack?.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {project.techStack.map((tech) => (
            <span key={tech} className="chip">{tech}</span>
          ))}
        </div>
      )}

      {project.image && (
        <img
          src={project.image}
          alt={`${project.name} preview`}
          width="1200"
          height="675"
          loading="lazy"
          className="mt-10 aspect-video w-full rounded-lg border border-grid object-cover"
        />
      )}

      <div className="mt-12 grid gap-10">
        {project.problem && (
          <section className="border-t border-grid pt-8">
            <h2 className="text-2xl font-semibold">Problem</h2>
            <p className="muted mt-4 leading-8">{project.problem}</p>
          </section>
        )}

        {(project.role || project.contribution?.length > 0) && (
          <section className="border-t border-grid pt-8">
            <h2 className="text-2xl font-semibold">Role &amp; Contribution</h2>
            {project.role && <p className="muted mt-4 leading-8">{project.role}</p>}
            {project.contribution?.length > 0 && (
              <ul className="muted mt-5 list-disc space-y-2 pl-5">
                {project.contribution.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        )}

        {project.challenges?.length > 0 && (
          <section className="border-t border-grid pt-8">
            <h2 className="text-2xl font-semibold">Technical Decisions &amp; Challenges</h2>
            <ul className="muted mt-5 list-disc space-y-2 pl-5">
              {project.challenges.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {project.outcome && (
          <section className="border-t border-grid pt-8">
            <h2 className="text-2xl font-semibold">Outcome</h2>
            <p className="muted mt-4 leading-8">{project.outcome}</p>
          </section>
        )}

        {project.lessons?.length > 0 && (
          <section className="border-t border-grid pt-8">
            <h2 className="text-2xl font-semibold">Lessons</h2>
            <ul className="muted mt-5 list-disc space-y-2 pl-5">
              {project.lessons.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {(project.githubUrl || project.externalUrl) && (
        <div className="mt-10 flex flex-wrap gap-6 border-t border-grid pt-8">
          {project.githubUrl && (
            <a className="work-action soft-link" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
              repository <ArrowUpRight aria-hidden="true" />
            </a>
          )}
          {project.externalUrl && (
            <a className="work-action soft-link" href={project.externalUrl} target="_blank" rel="noopener noreferrer">
              live project <ArrowUpRight aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </article>
  );
}
