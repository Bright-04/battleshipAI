import { describe, expect, test } from 'vitest';
import { AIS, type Ai } from '../src/ai/index.ts';
import { observe } from '../src/ai/knowledge.ts';
import { sunkShips } from '../src/game/battle.ts';
import { randomFleet } from '../src/game/fleet.ts';
import { seeded } from '../src/game/random.ts';
import type { Side } from '../src/game/types.ts';

/** Shots each game took, over random fleets. */
function play(ai: Ai, games: number, seed: number): number[] {
  const random = seeded(seed);
  return Array.from({ length: games }, () => {
    let side: Side = { fleet: randomFleet(random), shots: [] };
    while (sunkShips(side).length < side.fleet.length) {
      const cell = ai.target(observe(side), random);
      if (side.shots.includes(cell)) throw new Error(`${ai.name} fired twice at ${cell}`);
      side = { ...side, shots: [...side.shots, cell] };
    }
    return side.shots.length;
  });
}

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

// Measured on the Python version; see the design document. The seeds make these repeatable.
describe('strength', { timeout: 60_000 }, () => {
  test('Probability is stronger than the original', () => {
    const shots = play(AIS.probability, 500, 1);
    expect(mean(shots)).toBeLessThan(48.8);
    expect(Math.max(...shots)).toBeLessThan(100);
  });

  test('Genetic plays like the original', () => {
    expect(Math.abs(mean(play(AIS.genetic, 500, 1)) - 47.9)).toBeLessThan(1.5);
  });
});
