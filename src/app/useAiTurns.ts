import { useEffect } from 'react';
import { AIS, type AiId } from '../ai/index.ts';
import { observe } from '../ai/knowledge.ts';
import { fire, opponentOf } from '../game/battle.ts';
import type { Battle } from '../game/types.ts';

/** Which AI plays each side; null is a person. */
export type Pilots = readonly [AiId | null, AiId | null];

/** Fires for the AI whose turn it is, after a pause. A null delay holds the battle. */
export function useAiTurns(
  battle: Battle,
  [first, second]: Pilots,
  delay: number | null,
  onChange: (battle: Battle) => void,
): void {
  const pilot = battle.turn === 0 ? first : second;
  useEffect(() => {
    if (!pilot || delay === null || battle.winner !== null) return;
    const timer = setTimeout(() => {
      const known = observe(battle.sides[opponentOf(battle.turn)]);
      onChange(fire(battle, AIS[pilot].target(known, Math.random)));
    }, delay);
    return () => clearTimeout(timer);
  }, [battle, pilot, delay, onChange]);
}
