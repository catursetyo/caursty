import { useEffect, useState } from 'react';
import { Home } from 'lucide-react';
import { sections } from '../../data/sections';

export default function Navbar({ activePath, onNavigate }) {
  const [scrolled, setScrolled] = useState(() => window.scrollY > window.innerHeight * 0.72);

  useEffect(() => {
    if (activePath !== '/') return undefined;

    const update = () => setScrolled(window.scrollY > window.innerHeight * 0.72);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [activePath]);

  const visible = activePath !== '/' || scrolled;

  return (
    <nav className={`site-nav ${visible ? 'site-nav--visible' : ''}`} aria-label="Primary navigation" inert={!visible}>
      <a
        href={activePath === '/' ? '#home' : '/'}
        aria-label="Home"
        onClick={activePath === '/' ? undefined : (event) => handleNav(event, '/', onNavigate)}
        className="site-nav-home soft-link"
      >
        <Home className="h-4 w-4" />
      </a>

      <div className="site-nav-links">
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={activePath === '/' ? `#${id}` : `/#${id}`}
            className={`site-nav-link soft-link ${activePath.startsWith(`/${id}`) ? 'active' : ''}`}
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}

function handleNav(event, path, onNavigate) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  onNavigate(path);
}
