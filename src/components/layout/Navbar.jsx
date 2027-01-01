import { Home } from 'lucide-react';
import { sections } from '../../data/sections';

export default function Navbar({ activePath, onNavigate }) {
  if (activePath === '/') return null;

  return (
    <nav className="site-nav" aria-label="Primary navigation">
      <a
        href="/"
        aria-label="Home"
        onClick={(event) => handleNav(event, '/', onNavigate)}
        className="site-nav-home soft-link"
      >
        <Home className="h-4 w-4" />
      </a>

      <div className="site-nav-links">
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={`/#${id}`}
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
