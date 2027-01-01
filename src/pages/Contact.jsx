import { ArrowUpRight } from 'lucide-react';
import { socials } from '../data/socials';

export default function Contact() {
  return (
    <section className="page-shell">
      <p className="meta">contact</p>
      <h1 className="page-title mt-4">Let's connect.</h1>
      <SocialLinks />
    </section>
  );
}

export function SocialLinks() {
  return (
    <div className="social-list">
      {socials.map((social) => (
        <a
          key={social.label}
          className="soft-link social-row"
          href={social.href}
          target={social.href.startsWith('http') ? '_blank' : undefined}
          rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
        >
          <span className="social-label">{social.label}</span>
          <span className="social-slash" aria-hidden="true">/</span>
          <strong>{social.value}</strong>
          <ArrowUpRight aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
