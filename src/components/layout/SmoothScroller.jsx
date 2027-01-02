import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export default function SmoothScroller() {
  const { pathname, hash } = useLocation();
  const lenisRef = useRef(null);
  const prevPathnameRef = useRef(pathname);
  const isHome = pathname === '/';

  useEffect(() => {
    if (isHome) return undefined;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = true;
    let loading = false;
    let lenis;

    const sync = async () => {
      if (media.matches) {
        lenis?.destroy();
        lenis = undefined;
        lenisRef.current = null;
        return;
      }
      if (lenis || loading) return;
      loading = true;
      try {
        const { default: Lenis } = await import('lenis');
        if (!active || media.matches || lenis) return;
        lenis = new Lenis({ autoRaf: true, duration: 1.05 });
        lenisRef.current = lenis;
      } catch {
        return;
      } finally {
        loading = false;
      }
    };

    const onHashChange = () => {
      const target = findHashTarget(window.location.hash);
      if (!target) return;
      if (lenisRef.current) lenisRef.current.scrollTo(target);
      else target.scrollIntoView();
    };

    sync();
    media.addEventListener('change', sync);
    window.addEventListener('hashchange', onHashChange);

    return () => {
      active = false;
      media.removeEventListener('change', sync);
      window.removeEventListener('hashchange', onHashChange);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [isHome]);

  useEffect(() => {
    const sameRoute = prevPathnameRef.current === pathname;
    prevPathnameRef.current = pathname;

    if (isHome) {
      if (!sameRoute && window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return undefined;
    }

    const frame = requestAnimationFrame(() => {
      const lenis = lenisRef.current;
      if (hash) {
        const target = findHashTarget(hash);
        if (!target) return;
        if (lenis) lenis.scrollTo(target, { immediate: !sameRoute });
        else target.scrollIntoView();
        return;
      }
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: 'auto' });
    });

    return () => cancelAnimationFrame(frame);
  }, [isHome, pathname, hash]);

  return null;
}

function findHashTarget(hash) {
  const raw = hash.slice(1);
  if (!raw) return null;
  try {
    return document.getElementById(decodeURIComponent(raw));
  } catch {
    return document.getElementById(raw);
  }
}
