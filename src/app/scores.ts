import { type AiId, isAiId } from '../ai/index.ts';
import { CELLS, SHIPS } from '../game/types.ts';
import { isRecord } from './storage.ts';

export type Score = { name: string; shots: number; opponent: AiId; date: string };

const KEPT = 10;
const FEWEST_SHOTS = SHIPS.reduce((sum, ship) => sum + ship.length, 0);

export function addScore(scores: readonly Score[], score: Score): Score[] {
  return [...scores, score].sort((a, b) => a.shots - b.shots).slice(0, KEPT);
}

function isScore(value: unknown): value is Score {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.date === 'string' &&
    isAiId(value.opponent) &&
    typeof value.shots === 'number' &&
    value.shots >= FEWEST_SHOTS &&
    value.shots <= CELLS
  );
}

export function readScores(value: unknown): Score[] {
  return Array.isArray(value) ? value.filter(isScore) : [];
}
