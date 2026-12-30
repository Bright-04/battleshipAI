/** Measures how many shots an AI needs: `npm run strength -- probability 2000`. */
import { AIS, type AiId } from '../src/ai/index.ts';
import { observe } from '../src/ai/knowledge.ts';
import { sunkShips } from '../src/game/battle.ts';
import { randomFleet } from '../src/game/fleet.ts';
import { seeded } from '../src/game/random.ts';
import type { Side } from '../src/game/types.ts';

const [id = 'probability', games = '2000', seed = '7'] = process.argv.slice(2);
const ai = AIS[id as AiId];
if (!ai) throw new Error(`No such AI: ${id}. Choose from ${Object.keys(AIS).join(', ')}.`);

const random = seeded(Number(seed));
const shots = Array.from({ length: Number(games) }, () => {
  let side: Side = { fleet: randomFleet(random), shots: [] };
  while (sunkShips(side).length < side.fleet.length) {
    side = { ...side, shots: [...side.shots, ai.target(observe(side), random)] };
  }
  return side.shots.length;
}).sort((a, b) => a - b);

const mean = shots.reduce((a, b) => a + b, 0) / shots.length;
process.stdout.write(
  `${ai.name}: ${shots.length} games, mean ${mean.toFixed(1)}, ` +
    `median ${shots[Math.floor(shots.length / 2)]}, best ${shots[0]}, worst ${shots.at(-1)}\n`,
);
