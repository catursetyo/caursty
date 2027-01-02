import { lazy } from 'react';

export function lazyWithFallback(load, fallback) {
  return lazy(() => load().catch(() => ({ default: fallback })));
}
