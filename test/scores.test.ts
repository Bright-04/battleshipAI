import { describe, expect, test } from 'vitest';
import { addScore, readScores, type Score } from '../src/app/scores.ts';

const score = (shots: number, name = 'Ada'): Score => ({
  name,
  shots,
  opponent: 'genetic',
  date: '2026-12-30',
});

describe('high scores', () => {
  test('fewest shots come first, and only ten are kept', () => {
    const scores = [30, 50, 40, 60, 35, 45, 55, 65, 33, 44, 20].reduce<Score[]>(
      (list, shots) => addScore(list, score(shots)),
      [],
    );
    expect(scores.map((s) => s.shots)).toEqual([20, 30, 33, 35, 40, 44, 45, 50, 55, 60]);
  });

  test('in a tie the older score stays ahead', () => {
    const scores = addScore([score(30, 'First')], score(30, 'Second'));
    expect(scores.map((s) => s.name)).toEqual(['First', 'Second']);
  });

  test('damaged entries are dropped, the rest kept', () => {
    const impossible = score(16);
    expect(readScores([score(40), null, { name: 'x' }, impossible, 'y'])).toEqual([score(40)]);
    expect(readScores({})).toEqual([]);
  });
});
