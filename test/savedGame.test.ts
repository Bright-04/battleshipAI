import { describe, expect, test } from 'vitest';
import { readGame, writeGame } from '../src/app/savedGame.ts';
import { fire, startBattle } from '../src/game/battle.ts';
import { randomFleet } from '../src/game/fleet.ts';
import { seeded } from '../src/game/random.ts';

const random = seeded(3);
const start = startBattle(randomFleet(random), randomFleet(random));
const stored = (battle = start) =>
  JSON.parse(JSON.stringify(writeGame({ opponent: 'genetic', battle })));

describe('a saved battle', () => {
  test('comes back as it was, on either turn', () => {
    for (const battle of [start, fire(start, 5), fire(fire(start, 5), 6)]) {
      expect(readGame(stored(battle))).toEqual({ opponent: 'genetic', battle });
    }
  });

  test('is refused when it is not a legal battle', () => {
    const good = stored(fire(start, 5));
    const bad = [
      null,
      {},
      { ...good, opponent: 'hal' },
      { ...good, fleets: [good.fleets[0]] },
      { ...good, fleets: [good.fleets[0], good.fleets[1].slice(1)] },
      { ...good, shots: [[], [5, 5]] },
      { ...good, shots: [[], [100]] },
      { ...good, shots: [[], ['5']] },
      { ...good, shots: [[1, 2, 3], [5]] },
    ];
    for (const value of bad) expect(readGame(value)).toBeNull();
  });
});
