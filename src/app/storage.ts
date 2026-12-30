const PREFIX = 'battleship:';

/**
 * Reads a stored value. `read` turns whatever was stored into a valid value; it gets null when
 * nothing usable is there, because browsers can block storage and people can edit it.
 */
export function load<T>(key: string, read: (value: unknown) => T): T {
  let value: unknown = null;
  try {
    value = JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null');
  } catch {
    // Corrupt or blocked: carry on without it.
  }
  return read(value);
}

/** Stores a value, or removes it when it is null. */
export function save(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(PREFIX + key);
    else localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Blocked or full: the game works without it.
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
