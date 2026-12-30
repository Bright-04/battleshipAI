import { useSyncExternalStore } from 'react';

const ROUTES = ['home', 'deploy', 'battle', 'watch'] as const;
export type Route = (typeof ROUTES)[number];

const read = (): Route => ROUTES.find((route) => location.hash === `#/${route}`) ?? 'home';

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

export const hrefOf = (route: Route): string => `#/${route}`;

export function go(route: Route): void {
  location.hash = hrefOf(route);
}

/** The screen in the address, so the browser's back button works. */
export const useRoute = (): Route => useSyncExternalStore(subscribe, read);
