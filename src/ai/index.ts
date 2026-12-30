import { pick, type Random } from '../game/random.ts';
import { CELLS, type Cell } from '../game/types.ts';
import { EXPLORATION, geneticScores } from './genetic.ts';
import { isUsed, type Knowledge } from './knowledge.ts';
import { probabilityScores } from './probability.ts';

export type AiId = 'probability' | 'genetic';

export type Ai = {
  id: AiId;
  name: string;
  summary: string;
  /** How much the AI wants to fire at each cell. Used cells score zero. */
  scores(known: Knowledge): number[];
  target(known: Knowledge, random: Random): Cell;
};

function best(scores: readonly number[], random: Random): Cell {
  const top = Math.max(...scores);
  return pick(
    scores.flatMap((score, cell) => (score === top ? [cell] : [])),
    random,
  );
}

function anywhere(known: Knowledge, random: Random): Cell {
  const free = Array.from({ length: CELLS }, (_, cell) => cell).filter((c) => !isUsed(known, c));
  return pick(free, random);
}

export const AIS: Record<AiId, Ai> = {
  probability: {
    id: 'probability',
    name: 'Probability',
    summary: 'Counts every way your ships could still fit, and fires where most of them overlap.',
    scores: probabilityScores,
    target: (known, random) => best(probabilityScores(known), random),
  },
  genetic: {
    id: 'genetic',
    name: 'Genetic',
    summary: 'Plays by instincts evolved over 100 generations, with the odd wild shot.',
    scores: geneticScores,
    target: (known, random) =>
      random() < EXPLORATION ? anywhere(known, random) : best(geneticScores(known), random),
  },
};

export const isAiId = (value: unknown): value is AiId =>
  typeof value === 'string' && Object.hasOwn(AIS, value);
