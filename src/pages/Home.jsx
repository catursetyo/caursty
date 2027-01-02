import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, GraduationCap, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Wordmark from '../components/ui/Wordmark';
import { credits } from '../data/credits';
import { sectionFromHash, sections } from '../data/sections';
import { socials } from '../data/socials';
import { lazyWithFallback } from '../lib/lazyWithFallback';
import { getSiteViews } from '../lib/viewCounter';
import { PostList } from './Blog';
import { SocialLinks } from './Contact';
import { ProjectPlaceholder } from './Projects';

const Guestbook = lazyWithFallback(() => import('./Guestbook'), () => (
  <p className="guestbook-state" role="status">
    Guestbook could not load.{' '}
    <button type="button" className="soft-link" onClick={() => window.location.reload()}>Reload page</button>
  </p>
));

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
const email = socials.find((social) => social.label === 'email');

function About() {
  return (
    <>
      <div className="about-lockup">
        <img src="/profile/profile.webp" alt="Catur Setyo Ragil" width="80" height="80" loading="lazy" />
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
      <SocialLinks />
    </>
  );
}

function Experience() {
  return (
    <div className="experience">
      <GraduationCap size={24} strokeWidth={1.4} aria-hidden="true" />
      <div>
        <p className="section-label">current studies</p>
        <h3>Information Technology</h3>
        <p>Institut Teknologi Sepuluh Nopember</p>
        <p className="about-copy">My work spans backend development, databases and applied AI.</p>
      </div>
    </div>
  );
}

function Credits() {
  return (
    <>
      <p className="about-copy">
        Thanks to{' '}
        <a className="soft-link underline underline-offset-4" href="https://akry.st/" target="_blank" rel="noopener noreferrer">
          akryst<ArrowUpRight className="inline" size={15} aria-hidden="true" />
        </a>{' '}
        for the inspiration behind the opening screen, the flowing letters and the way the menu opens each section.
      </p>
      {credits.map(({ title, links }) => (
        <section key={title} className="mt-6">
          <h3 className="section-label">{title}</h3>
          <ul className="mt-2">
            {links.map(([name, role, href]) => (
              <li key={name}>
                <a className="soft-link credit-link" href={href} target="_blank" rel="noopener noreferrer">
                  <span>{name}</span>
                  <span className="text-sm text-white/70">{role}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function HomeHero({ active, entered, onEnter, views }) {
  const firstLink = useRef(null);
  const hero = useRef(null);
  const canvas = useRef(null);
  const animation = useRef(null);
  const [motion, setMotion] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const update = () => setMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  const showWall = motion && !failed;
  useEffect(() => {
    if (!showWall) return;
    const surface = canvas.current;
    const opening = hero.current.dataset.entered === 'false';
    let cancelled = false;

    async function start() {
      const context = surface.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
      if (!context) throw new Error('WebGL2 unavailable');
      const { animatePages } = await import('../lib/landingMotion');
      if (!cancelled) animation.current = animatePages(hero.current, context, opening);
    }

    const fallback = () => { if (!cancelled) setFailed(true); };
    surface.addEventListener('webglcontextlost', fallback);
    start().catch(fallback);
    return () => {
      cancelled = true;
      surface.removeEventListener('webglcontextlost', fallback);
      animation.current?.dispose();
      animation.current = null;
    };
  }, [showWall]);

  const paused = Boolean(active);
  useEffect(() => {
    animation.current?.setPaused(paused);
  }, [paused]);

  function enter() {
    onEnter();
    requestAnimationFrame(() => firstLink.current?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    if (entered) return;
    function continueOnEnter(event) {
      if (event.key === 'Enter' && event.target === document.body) {
        hero.current.querySelector('.home-continue').click();
      }
    }
    window.addEventListener('keydown', continueOnEnter);
    return () => window.removeEventListener('keydown', continueOnEnter);
  }, [entered]);

  return (
    <section
      ref={hero}
      className="home-hero"
      aria-labelledby="home-title"
      data-entered={entered}
      data-panel={Boolean(active)}
      onClick={(event) => {
        if (!entered && !event.target.closest('a, button')) enter();
      }}
    >
      {sections.map(({ id }) => <span key={id} id={id} className="absolute top-0" aria-hidden="true" />)}
      <div className="home-backdrop" aria-hidden="true" data-fallback={motion === false || failed}>
        {showWall && <canvas ref={canvas} />}
      </div>
      <p className="home-location">surabaya, indonesia <span>UTC +7</span></p>
      <div className="home-stage">
        <div className="home-identity">
          <h1 id="home-title">
            <Wordmark flowing={motion && !active} />
          </h1>
          <div className="home-signature">
            <div className="home-divider">
              <img src="/favicon.svg" width="20" height="23" alt="" />
            </div>
            <p>catur setyo ragil</p>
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
          <span>click to continue <ChevronRight size={16} strokeWidth={1.4} aria-hidden="true" /></span>
          <small>or press enter</small>
        </button>

        <nav data-lenis-prevent="" id="home-menu" className="home-menu" aria-label="Home sections" inert={!entered}>
          {sections.map(({ id, label }, index) => (
            <Link
              key={id}
              ref={index === 0 ? firstLink : null}
              data-section={id}
              aria-controls={`${id}-panel`}
              aria-expanded={active === id}
              style={{ '--order': index }}
              to={`#${id}`}
            >
              <span>{label}</span>
            </Link>
          ))}
          <p className="home-role" style={{ '--order': sections.length }}>
            IT student · backend&nbsp;developer · AI&nbsp;engineer
          </p>
        </nav>
      </div>

      <div className="home-hero-meta">
        <a href={email.href}>
          {email.value} <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <span>{views?.toLocaleString('en-US') ?? '—'} {views === 1 ? 'visit' : 'visits'}</span>
      </div>
    </section>
  );
}

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const [views, setViews] = useState(null);
  const active = sectionFromHash(location.hash);
  const [entered, setEntered] = useState(() => Boolean(active));
  if (active && !entered) setEntered(true);
  const [guestbookLoaded, setGuestbookLoaded] = useState(() => active === 'guestbook');
  if (active === 'guestbook' && !guestbookLoaded) setGuestbookLoaded(true);
  const closeLink = useRef(null);
  const lastSection = useRef(null);

  useEffect(() => {
    getSiteViews().then(({ count }) => setViews(count));
  }, []);

  useLayoutEffect(() => {
    if (!active) {
      if (lastSection.current && entered) {
        document.querySelector(`#home-menu a[data-section="${lastSection.current}"]`)?.focus({ preventScroll: true });
      }
      return;
    }
    lastSection.current = active;
    document.getElementById(`${active}-panel`).scrollTop = 0;
    closeLink.current?.focus({ preventScroll: true });

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        navigate('#home');
      }
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [active, entered, navigate]);

  const content = {
    about: <About />,
    projects: <ProjectPlaceholder />,
    experience: <Experience />,
    achievements: <p className="about-copy">No achievements published yet.</p>,
    blog: <PostList />,
    guestbook: guestbookLoaded ? (
      <Suspense fallback={<p className="guestbook-state">Loading guestbook...</p>}>
        <Guestbook embedded />
      </Suspense>
    ) : null,
    contact: <SocialLinks />,
    credits: <Credits />,
  };

  return (
    <section id="home" className="home-page">
      <HomeHero views={views} active={active} entered={entered} onEnter={() => setEntered(true)} />
      <div className="home-panels">
        {sections.map(({ id, label }) => (
          <section
            key={id}
            id={`${id}-panel`}
            className="home-panel"
            inert={active !== id}
            aria-labelledby={`${id}-title`}
            data-lenis-prevent=""
          >
            <header className="panel-heading">
              <div>
                <p>
                  <img src="/favicon.svg" width="14" height="16" alt="" />
                  catur setyo ragil
                </p>
                <h2 id={`${id}-title`}>{label}</h2>
              </div>
              <Link
                ref={active === id ? closeLink : null}
                to="#home"
                aria-label={`Close ${label}`}
              >
                <X aria-hidden="true" size={21} />
              </Link>
            </header>
            <div className="panel-body">{content[id]}</div>
          </section>
        ))}
      </div>
    </section>
  );
}
