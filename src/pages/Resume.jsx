import { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { socials } from '../data/socials';

const email = socials.find((social) => social.label === 'email');

export default function Resume({ url = import.meta.env.VITE_RESUME_URL } = {}) {
  const resumeUrl = resolveResumeUrl(url);

  useEffect(() => {
    if (resumeUrl) window.location.replace(resumeUrl);
  }, [resumeUrl]);

  if (resumeUrl) {
    return (
      <section className="page-shell archive-page">
        <p className="meta">resume</p>
        <h1 className="page-title mt-4">Catur Setyo Ragil — Resume</h1>
        <p className="muted mt-5 max-w-2xl leading-8">
          Redirecting to Catur Setyo Ragil&apos;s resume. If it does not open automatically, use the link below.
        </p>
        <a className="work-action soft-link mt-8" href={resumeUrl} target="_blank" rel="noopener noreferrer">
          open resume <ArrowUpRight aria-hidden="true" />
        </a>
      </section>
    );
  }

  return (
    <section className="page-shell archive-page">
      <p className="meta">resume</p>
      <h1 className="page-title mt-4">Resume is being updated.</h1>
      <p className="muted mt-5 max-w-2xl leading-8">
        For Catur Setyo Ragil&apos;s current experience, project details, or internship inquiries, reach me directly by email.
      </p>
      <a className="work-action soft-link mt-8" href={email.href}>
        contact by email <span aria-hidden="true">→</span>
      </a>
    </section>
  );
}

function resolveResumeUrl(raw) {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || /^\/resume\/?($|[?#])/i.test(trimmed)) return '';
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
  } catch {
    return '';
  }
}
