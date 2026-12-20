import { useSyncExternalStore } from 'react';

// Hash routes so the static host never sees a deep path: refresh and shared links always load index.html.
export type Route =
  | { name: 'home' }
  | { name: 'concept'; slug: string; tab: 'lesson' | 'practice'; q?: string }
  | { name: 'review'; q?: string };

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'c' && parts[1]) {
    return parts[2] === 'practice'
      ? { name: 'concept', slug: parts[1], tab: 'practice', q: parts[3] }
      : { name: 'concept', slug: parts[1], tab: 'lesson' };
  }
  if (parts[0] === 'review') return { name: 'review', q: parts[1] };
  return { name: 'home' };
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash);
}

export const href = {
  home: () => '#/',
  concept: (slug: string) => `#/c/${slug}`,
  practice: (slug: string, q?: string) => `#/c/${slug}/practice${q ? `/${q}` : ''}`,
  review: (q?: string) => `#/review${q ? `/${q}` : ''}`,
};
