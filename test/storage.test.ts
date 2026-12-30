import { afterEach, describe, expect, test, vi } from 'vitest';
import { readSettings } from '../src/app/settings.ts';
import { load, save } from '../src/app/storage.ts';

const memory = (entries: Record<string, string> = {}) => {
  const map = new Map(Object.entries(entries));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key),
  };
};
const blocked = () => {
  throw new Error('Storage is blocked');
};

afterEach(() => vi.unstubAllGlobals());

describe('storage', () => {
  test('keeps what it is given', () => {
    vi.stubGlobal('localStorage', memory());
    save('settings', { ...readSettings(null), sound: false });
    expect(load('settings', readSettings).sound).toBe(false);
  });

  test('gives the defaults for corrupt or foreign data', () => {
    for (const text of ['{not json', 'null', '[]', '"x"', '{"sound":"loud","opponent":"hal"}']) {
      vi.stubGlobal('localStorage', memory({ 'battleship:settings': text }));
      expect(load('settings', readSettings)).toEqual(readSettings(null));
    }
  });

  test('survives a browser that blocks storage', () => {
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked });
    expect(load('settings', readSettings)).toEqual(readSettings(null));
    expect(() => save('settings', {})).not.toThrow();
    expect(() => save('settings', null)).not.toThrow();
  });
});
