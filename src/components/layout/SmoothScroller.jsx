import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export default function SmoothScroller() {
  const { pathname, hash } = useLocation();
  const lenisRef = useRef(null);
  const isHome = pathname === '/';

  useEffect(() => {
    if (isHome) return undefined;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = true;
    let lenis;

    const sync = async () => {
      if (media.matches) {
        lenis?.destroy();
        lenis = undefined;
        lenisRef.current = null;
        return;
      }
      if (lenis) return;
      const { default: Lenis } = await import('lenis');
      if (!active || media.matches) return;
      lenis = new Lenis({ autoRaf: true, duration: 1.05, anchors: true });
      lenisRef.current = lenis;
    };

    sync();
    media.addEventListener('change', sync);

    return () => {
      active = false;
      media.removeEventListener('change', sync);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [isHome]);

  useEffect(() => {
    if (isHome) return undefined;

    const frame = requestAnimationFrame(() => {
      const lenis = lenisRef.current;
      if (hash) {
        const target = findHashTarget(hash);
        if (!target) return;
        if (lenis) lenis.scrollTo(target, { immediate: true });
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
