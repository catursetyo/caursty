import { ArrowUpRight } from 'lucide-react';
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
  return (
    <>
      <p className="about-copy">I'm putting together a new selection of my work. In the meantime, you can browse my code on GitHub.</p>
      <a className="work-action soft-link" href={github.href} target="_blank" rel="noopener noreferrer">
        @{github.value} <ArrowUpRight aria-hidden="true" />
      </a>
    </>
  );
}
