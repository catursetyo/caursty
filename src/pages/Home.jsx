import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronRight, X } from 'lucide-react';
import { posts } from '../data/posts';
import { projects } from '../data/projects';
import { socials } from '../data/socials';
import { listenToPointer } from '../lib/landingMotion';
import { getSiteViews } from '../lib/viewCounter';
import Guestbook from './Guestbook';

const menu = [
  ['about me', '#about'],
  ['projects', '/projects'],
  ['guestbook', '#guestbook'],
  ['blog', '/blog'],
  ['resume', '/resume'],
  ['contact', '/contact'],
];

const skills = [
  ['JavaScript', '/icons/js.svg'],
  ['TypeScript', '/icons/ts.svg'],
  ['React', '/icons/react.svg'],
  ['Tailwind CSS', '/icons/tailwind.svg'],
  ['Next.js', '/icons/nextjs.svg'],
  ['Node.js', '/icons/nodejs.svg'],
  ['Go', '/icons/go.svg'],
  ['Python', '/icons/python.svg'],
  ['Django', '/icons/django.svg'],
  ['MongoDB', '/icons/mongodb.svg'],
  ['PostgreSQL', '/icons/postgre.svg'],
  ['PyTorch', '/icons/pytorch.svg'],
  ['TensorFlow', '/icons/tensorflow.svg'],
];
const languageColors = {
  Python: '#3572a5',
  'Next.js': '#f1f1f1',
  React: '#61dafb',
};

const email = socials.find((social) => social.label === 'email');
const year = new Date().getFullYear();

function showMenuInitially() {
  if (window.location.hash || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  try {
    return sessionStorage.getItem('caursty:entered') === 'yes';
  } catch {
    return true;
  }
}

function AboutPanel({ open, menuRef }) {
  const panelRef = useRef(null);
  const closeLink = useRef(null);

  useEffect(() => {
    if (!open) return;
    const trigger = menuRef.current;
    panelRef.current.scrollTop = 0;
    closeLink.current.focus({ preventScroll: true });

    function closeOnEscape(event) {
      if (event.key === 'Escape') window.location.hash = 'home';
    }

    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      if (!window.location.hash || window.location.hash === '#home') {
        trigger?.focus({ preventScroll: true });
      }
    };
  }, [open, menuRef]);

  return (
    <section
      ref={panelRef}
      id="about-panel"
      className="home-about"
      aria-labelledby="about-title"
      inert={!open}
      data-lenis-prevent=""
    >
      <header className="about-heading">
        <div>
          <p><img src="/favicon.svg" width="14" height="16" alt="" /> Catur Setyo Ragil</p>
          <h2 id="about-title">about me</h2>
        </div>
        <a ref={closeLink} href="#home" aria-label="Close about me"><X aria-hidden="true" size={21} /></a>
      </header>
      <div className="about-lockup">
        <img src="/profile/profile.png" alt="Catur Setyo Ragil" width="100" height="100" loading="lazy" />
        <div>
          <p className="about-intro">hey, i'm</p>
          <p className="about-name">caur.</p>
        </div>
      </div>
      <p className="about-copy">
        I build practical backend, data, and AI systems while studying Information Technology at Institut
        Teknologi Sepuluh Nopember.
      </p>
      <ul className="tech-list" aria-label="Core tools">
        {skills.map(([name, icon]) => (
          <li key={name} title={name}>
            <img src={icon} alt={name} width="28" height="28" loading="lazy" />
          </li>
        ))}
      </ul>
      <h3 className="section-label">find me at</h3>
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
    </section>
  );
}

function HomeHero({ onNavigate }) {
  const [entered, setEntered] = useState(showMenuInitially);
  const firstLink = useRef(null);
  const hero = useRef(null);
  const [aboutOpen, setAboutOpen] = useState(() => window.location.hash === '#about');

  useEffect(() => {
    if (!aboutOpen) return listenToPointer(hero.current);
  }, [aboutOpen]);

  useEffect(() => {
    function updateSection() {
      setEntered(true);
      setAboutOpen(window.location.hash === '#about');
    }

    window.addEventListener('hashchange', updateSection);
    return () => window.removeEventListener('hashchange', updateSection);
  }, []);

  function enter() {
    setEntered(true);
    requestAnimationFrame(() => firstLink.current?.focus({ preventScroll: true }));
    try {
      sessionStorage.setItem('caursty:entered', 'yes');
    } catch {
      // Storage can be disabled while the page is open.
    }
  }

  return (
    <section ref={hero} id="about" className="home-hero" aria-labelledby="home-title" data-entered={entered} data-about={aboutOpen}>
      <p className="home-location">surabaya, indonesia <span>UTC +7</span></p>
      <div className="home-stage">
        <div className="home-identity">
          <h1 id="home-title">
            <span className="home-mark">
              <img src="/caursty.svg" alt="caursty." width="530" height="142" />
              <canvas width="1060" height="284" aria-hidden="true" hidden />
            </span>
          </h1>
          <div className="home-signature">
            <div className="home-divider">
              <img src="/favicon.svg" width="25" height="29" alt="" />
            </div>
            <p>Catur Setyo Ragil</p>
          </div>
        </div>

        <button
          type="button"
          className="home-continue"
          onClick={enter}
          disabled={entered}
          aria-hidden={entered}
          aria-controls="home-menu"
        >
          click to continue <ChevronRight size={18} strokeWidth={1.4} aria-hidden="true" />
        </button>

        <nav id="home-menu" className="home-menu" aria-label="Home sections" inert={!entered}>
          {menu.map(([label, href], index) => (
            <a
              key={href}
              ref={href === '#about' ? firstLink : null}
              aria-controls={href === '#about' ? 'about-panel' : undefined}
              aria-expanded={href === '#about' ? aboutOpen : undefined}
              style={{ '--order': index }}
              href={href}
              onClick={(event) => handleInternalLink(event, href, onNavigate)}
            >
              <span>{label}</span>
            </a>
          ))}
          <p className="home-role" style={{ '--order': menu.length }}>
            IT student · backend&nbsp;developer · AI&nbsp;engineer
          </p>
        </nav>
      </div>

      <AboutPanel open={aboutOpen} menuRef={firstLink} />

      <div className="home-hero-meta">
        <a href={email.href}>
          {email.value} <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <span>© {year} caursty</span>
      </div>
    </section>
  );
}

export default function Home({ onNavigate }) {
  const [views, setViews] = useState(null);

  useEffect(() => {
    getSiteViews().then(({ count }) => setViews(count));
  }, []);

  return (
    <section id="home" className="home-page">
      <HomeHero onNavigate={onNavigate} />

      <div className="home-scroll">
        <section id="work" className="home-section home-work">
          <p className="section-label">my work</p>

          <div className="repo-grid">
            {projects.map((project) => {
              const href = project.externalUrl || project.githubUrl || '/projects';
              const external = Boolean(project.externalUrl || project.githubUrl);

              return (
                <a
                  key={project.id}
                  className="repo-card soft-link"
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  onClick={(event) => {
                    if (!external) handleInternalLink(event, href, onNavigate);
                  }}
                  style={{ '--repo-language': languageColors[project.techStack[0]] || 'var(--accent)' }}
                >
                  <div className="repo-card-header">
                    <BookOpen aria-hidden="true" />
                    <span>catursetyo</span>
                    <span className="repo-slash" aria-hidden="true">/</span>
                    <strong>{project.id}</strong>
                  </div>
                  <p>{project.description}</p>
                  <footer>
                    <span aria-hidden="true" />
                    {project.techStack[0]}
                  </footer>
                </a>
              );
            })}
          </div>

          <p className="repo-note">
            also check the full{' '}
            <a className="soft-link" href="/projects" onClick={(event) => handleInternalLink(event, '/projects', onNavigate)}>
              project archive
            </a>
          </p>
        </section>

        <section id="guestbook" className={`home-section home-bottom ${posts.length ? 'home-two-col' : ''}`}>
          <Guestbook embedded />

          {posts.length > 0 && (
            <aside>
              <p className="section-label">recent posts</p>
              <div className="post-list">
                {posts.slice(0, 4).map((post) => (
                  <a
                    key={post.slug}
                    className="soft-link post-row"
                    href={`/blog/${post.slug}`}
                    onClick={(event) => handleInternalLink(event, `/blog/${post.slug}`, onNavigate)}
                  >
                    <span>
                      <strong>{post.title}</strong>
                      <small>{post.tags.join(' · ')}</small>
                    </span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                ))}
              </div>
            </aside>
          )}
        </section>

        <footer className="home-footer">
          <span>Catur Setyo Ragil</span>
          <span>Surabaya, ID</span>
          {views !== null && <span>{views.toLocaleString()} visits</span>}
          <span>© {year}</span>
        </footer>
      </div>
    </section>
  );
}

function handleInternalLink(event, href, onNavigate) {
  if (!href.startsWith('/') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  onNavigate(href);
}
