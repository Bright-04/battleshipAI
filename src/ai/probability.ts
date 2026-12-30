import { CELLS } from '../game/types.ts';
import { isUsed, type Knowledge, possibleLines } from './knowledge.ts';

/** How much more likely a position becomes with each open hit it explains. */
const HIT_FACTOR = 20;

/**
 * Counts, for every cell, the positions of the remaining ships that would cover it. Once a ship
 * has been hit, only positions through a hit count, and those that explain more hits weigh more.
 */
export function probabilityScores(known: Knowledge): number[] {
  const scores = new Array<number>(CELLS).fill(0);
  const hunting = known.openHits.size === 0;
  for (const length of known.remaining) {
    for (const line of possibleLines(known, length)) {
      const hits = line.filter((cell) => known.openHits.has(cell)).length;
      if (!hunting && hits === 0) continue;
      const weight = hunting ? 1 : HIT_FACTOR ** (hits - 1);
      for (const cell of line) scores[cell]! += weight;
    }
  }
  return scores.map((score, cell) => (isUsed(known, cell) ? 0 : score));
}
