import { Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { lazyWithFallback } from './lib/lazyWithFallback';
import { canonicalUrl } from './lib/publicRoutes';
import SmoothScroller from './components/layout/SmoothScroller';
import DataOverlay from './components/ui/DataOverlay';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Contact from './pages/Contact';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import ProjectDetail from './pages/ProjectDetail';
import Projects from './pages/Projects';

const Navbar = lazyWithFallback(() => import('./components/layout/Navbar'), () => (
  <nav className="site-nav" aria-label="Primary navigation">
    <Link className="soft-link" to="/">Home</Link>
    <button type="button" onClick={() => window.location.reload()}>Reload navigation</button>
  </nav>
));
const OwnerLogin = lazyWithFallback(() => import('./pages/OwnerLogin'), () => (
  <section className="page-shell archive-page">
    <h1 className="page-title">Owner login unavailable</h1>
    <button className="command-button" type="button" onClick={() => window.location.reload()}>Reload page</button>
  </section>
));

export function AppShell() {
  const { pathname } = useLocation();
  const canonical = canonicalUrl(pathname);
  const isHome = pathname === '/';

  return (
    <>
      {canonical ? (
        <>
          <link rel="canonical" href={canonical} />
          <meta property="og:url" content={canonical} />
        </>
      ) : <meta name="robots" content="noindex" />}
      <SmoothScroller />
      {!isHome && (
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
      )}
      {!isHome && <DataOverlay />}

      <main className="site-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/owner/login"
            element={
              <Suspense fallback={<section className="page-shell archive-page"><p className="muted">Loading...</p></section>}>
                <OwnerLogin />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
