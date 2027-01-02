import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="page-shell archive-page">
      <p className="meta">error / 404</p>
      <h1 className="page-title mt-4">Page not found.</h1>
      <p className="muted mt-6">The page you requested does not exist or has moved.</p>
      <Link className="work-action soft-link" to="/">
        return home <ArrowUpRight aria-hidden="true" />
      </Link>
    </section>
  );
}
