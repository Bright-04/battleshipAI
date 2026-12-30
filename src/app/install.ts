import { useSyncExternalStore } from 'react';

export const RELEASES_URL = 'https://github.com/Bright-04/battleshipAI/releases/latest';
export const SOURCE_URL = 'https://github.com/Bright-04/battleshipAI';

/** True inside the Windows app, which needs no install or download links. */
export const isDesktopApp = '__TAURI_INTERNALS__' in window;

type InstallPrompt = Event & { prompt(): Promise<unknown> };

let waiting: InstallPrompt | null = null;
const listeners = new Set<() => void>();

function update(next: InstallPrompt | null) {
  waiting = next;
  for (const listener of listeners) listener();
}

// The browser offers this once, possibly before React has rendered.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  update(event as InstallPrompt);
});
window.addEventListener('appinstalled', () => update(null));

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** A function that opens the browser's install dialog, or null when it offers none. */
export function useInstall(): (() => void) | null {
  const prompt = useSyncExternalStore(subscribe, () => waiting);
  if (!prompt) return null;
  return () => {
    // A prompt can be shown only once.
    update(null);
    void prompt.prompt();
  };
}
