import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, GraduationCap, X } from 'lucide-react';
import Wordmark from '../components/ui/Wordmark';
import { sections } from '../data/sections';
import { socials } from '../data/socials';
import { listenToPointer } from '../lib/landingMotion';
import { getSiteViews } from '../lib/viewCounter';
import { PostList } from './Blog';
import { SocialLinks } from './Contact';
import Guestbook from './Guestbook';
import { ProjectPlaceholder } from './Projects';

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
const year = new Date().getFullYear();

function About() {
  return (
    <>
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

function currentSection() {
  const hash = window.location.hash.slice(1);
  if (hash === 'work') return 'projects';
  return sections.find(({ id }) => id === hash)?.id;
}

function HomeHero({ active, entered, onEnter, views }) {
  const firstLink = useRef(null);
  const hero = useRef(null);

  useEffect(() => {
    if (!active) return listenToPointer(hero.current);
  }, [active]);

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
      <div className="home-backdrop" aria-hidden="true" />
      <p className="home-location">surabaya, indonesia <span>UTC +7</span></p>
      <div className="home-stage">
        <div className="home-identity">
          <h1 id="home-title">
            <Wordmark paused={Boolean(active)} />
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
          <span>click to continue <ChevronRight size={16} strokeWidth={1.4} aria-hidden="true" /></span>
          <small>or press enter</small>
        </button>

        <nav data-lenis-prevent="" id="home-menu" className="home-menu" aria-label="Home sections" inert={!entered}>
          {sections.map(({ id, label }, index) => (
            <a
              key={id}
              ref={index === 0 ? firstLink : null}
              aria-controls={`${id}-panel`}
              aria-expanded={active === id}
              style={{ '--order': index }}
              href={`#${id}`}
            >
              <span>{label}</span>
            </a>
          ))}
          <p className="home-role" style={{ '--order': sections.length }}>
            IT student · backend&nbsp;developer · AI&nbsp;engineer
          </p>
        </nav>
      </div>

      <div className="home-hero-meta">
        <a href={email.href}>
          {email.value} <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <span>© {year} caursty{views !== null && ` · ${views.toLocaleString()} visits`}</span>
      </div>
    </section>
  );
}

export default function Home({ onNavigate }) {
  const [views, setViews] = useState(null);
  const [active, setActive] = useState(() =>
    performance.getEntriesByType('navigation')[0]?.type === 'reload' ? undefined : currentSection()
  );
  const [entered, setEntered] = useState(Boolean(active));
  const closeLink = useRef(null);
  const lastSection = useRef(null);

  useEffect(() => {
    if (!entered && (currentSection() || window.location.hash === '#home')) {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    }
  }, [entered]);

  useEffect(() => {
    getSiteViews().then(({ count }) => setViews(count));
    let fade;
    function update() {
      setEntered(true);
      fade?.cancel();
      const panel = closeLink.current?.closest('.home-panel');
      const next = currentSection();
      if (!panel || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setActive(next);
        return;
      }
      fade = panel.animate({ opacity: 0 }, { duration: 140, fill: 'forwards' });
      fade.onfinish = () => {
        fade.cancel();
        setActive(next);
      };
    }
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('hashchange', update);
      fade?.cancel();
    };
  }, []);

  useEffect(() => {
    if (!active) {
      if (lastSection.current) {
        document.querySelector(`#home-menu a[href="#${lastSection.current}"]`)?.focus({ preventScroll: true });
      }
      return;
    }
    lastSection.current = active;
    document.getElementById(`${active}-panel`).scrollTop = 0;
    closeLink.current.focus({ preventScroll: true });

    function closeOnEscape(event) {
      if (event.key === 'Escape') window.location.hash = 'home';
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [active]);

  const content = {
    about: <About />,
    projects: <ProjectPlaceholder />,
    experience: <Experience />,
    achievements: <p className="about-copy">No achievements published yet.</p>,
    blog: <PostList onNavigate={onNavigate} />,
    guestbook: <Guestbook embedded />,
    contact: <SocialLinks />,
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
            hidden={active !== id}
            aria-labelledby={`${id}-title`}
            data-lenis-prevent=""
          >
            <header className="panel-heading">
              <div>
                <p>
                  <img src="/favicon.svg" width="14" height="16" alt="" />
                  Catur Setyo Ragil
                </p>
                <h2 id={`${id}-title`}>{label}</h2>
              </div>
              {active === id && (
                <a ref={closeLink} href="#home" aria-label={`Close ${label}`}><X aria-hidden="true" size={21} /></a>
              )}
            </header>
            <div className="panel-body">{content[id]}</div>
          </section>
        ))}
      </div>
    </section>
  );
}
