import { CELLS, columnOf, rowOf, SIZE } from '../game/types.ts';
import { isUsed, type Knowledge, possibleLines } from './knowledge.ts';
import strategy from './strategy.json' with { type: 'json' };

/** How often the evolved strategy ignores its scores and fires at random. */
export const EXPLORATION = strategy.explorationRate;

const isEdge = (index: number) => index === 0 || index === SIZE - 1;

/**
 * The formula of the original project. Its weights were not chosen by hand: a genetic algorithm
 * bred 1,000 strategies for 100 generations, and `strategy.json` holds the winner.
 */
export function geneticScores(known: Knowledge): number[] {
  const density = new Array<number>(CELLS).fill(0);
  for (const length of known.remaining) {
    for (const line of possibleLines(known, length)) {
      for (const cell of line) density[cell]! += 1 / known.remaining.length;
    }
  }
  return density.map((ships, cell) => {
    if (isUsed(known, cell)) return 0;
    const row = rowOf(cell);
    const column = columnOf(cell);
    const neighbours = [
      row > 0 && cell - SIZE,
      row < SIZE - 1 && cell + SIZE,
      column > 0 && cell - 1,
      column < SIZE - 1 && cell + 1,
    ];
    const hits = neighbours.filter((next) => next !== false && known.openHits.has(next)).length;
    return (
      hits * strategy.hitWeight +
      ((row + column) % 2 === 0 ? strategy.patternWeight : 0) +
      ships * strategy.densityWeight +
      (isEdge(row) || isEdge(column) ? strategy.edgeWeight : 0)
    );
  });
}
