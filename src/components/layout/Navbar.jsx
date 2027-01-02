import '@fontsource/barlow-condensed/latin-700.css';
import { Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { sections } from '../../data/sections';

export default function Navbar() {
  const { pathname } = useLocation();
  if (pathname === '/') return null;
  const current = pathname.toLowerCase();

  return (
    <nav className="site-nav" aria-label="Primary navigation">
      <Link
        to="/"
        aria-label="Home"
        className="site-nav-home soft-link"
      >
        <Home className="h-4 w-4" />
      </Link>

      <div className="site-nav-links">
        {sections.map(({ id, label }) => {
          const active = current === `/${id}` || current.startsWith(`/${id}/`);
          return (
            <Link
              key={id}
              to={`/#${id}`}
              aria-current={active ? 'page' : undefined}
              className={`site-nav-link soft-link ${active ? 'active' : ''}`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
