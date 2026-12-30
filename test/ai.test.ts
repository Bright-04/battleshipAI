import { describe, expect, test } from 'vitest';
import { AIS } from '../src/ai/index.ts';
import { observe } from '../src/ai/knowledge.ts';
import { seeded } from '../src/game/random.ts';
import { CELLS, type Fleet } from '../src/game/types.ts';

const ALL = Object.values(AIS);
const { probability } = AIS;

const FLEET: Fleet = [
  { ship: 'carrier', start: 0, vertical: false },
  { ship: 'battleship', start: 10, vertical: false },
  { ship: 'cruiser', start: 44, vertical: false },
  { ship: 'submarine', start: 70, vertical: false },
  { ship: 'destroyer', start: 54, vertical: false },
];

describe('what an AI knows', () => {
  test('is the same for two fleets that answered its shots the same way', () => {
    const moved = FLEET.map((p) => (p.ship === 'carrier' ? { ...p, start: 95 } : p));
    const shots = [44, 45, 39];
    expect(observe({ fleet: moved, shots })).toEqual(observe({ fleet: FLEET, shots }));
  });

  test('separates misses, open hits and sunk ships', () => {
    const known = observe({ fleet: FLEET, shots: [99, 44, 54, 55] });
    expect([...known.misses]).toEqual([99]);
    expect([...known.openHits]).toEqual([44]);
    expect([...known.sunk].sort()).toEqual([54, 55]);
    expect(known.remaining).toEqual([5, 4, 3, 3]);
  });
});

describe.each(ALL)('$name', (ai) => {
  test('scores every cell, and used cells at zero', () => {
    const scores = ai.scores(observe({ fleet: FLEET, shots: [99, 44] }));
    expect(scores).toHaveLength(CELLS);
    expect(scores.every((score) => Number.isFinite(score) && score >= 0)).toBe(true);
    expect([scores[99], scores[44]]).toEqual([0, 0]);
  });

  test('finds the only cell left', () => {
    const shots = Array.from({ length: CELLS }, (_, cell) => cell).filter((cell) => cell !== 72);
    expect(ai.target(observe({ fleet: FLEET, shots }), seeded(1))).toBe(72);
  });
});

describe('Probability', () => {
  test('follows a line of hits', () => {
    const known = observe({ fleet: FLEET, shots: [11, 12] });
    for (let seed = 0; seed < 20; seed++) {
      expect([10, 13]).toContain(probability.target(known, seeded(seed)));
    }
  });

  test('returns to a hit on a second ship after sinking the first', () => {
    const known = observe({ fleet: FLEET, shots: [44, 54, 55] });
    for (let seed = 0; seed < 20; seed++) {
      expect([34, 43, 45]).toContain(probability.target(known, seeded(seed)));
    }
  });
});
