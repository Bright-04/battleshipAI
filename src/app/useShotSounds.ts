import { useEffect, useRef } from 'react';
import { shipAt, sunkShips } from '../game/battle.ts';
import type { Battle } from '../game/types.ts';
import { playEffect } from './sound.ts';

/** Plays each new shot. `person` hears a win or a loss; in AI vs AI there is neither. */
export function useShotSounds(battle: Battle, enabled: boolean, person: boolean): void {
  const heard = useRef(battle);
  useEffect(() => {
    const before = heard.current;
    heard.current = battle;
    if (!enabled) return;
    battle.sides.forEach((side, i) => {
      const old = before.sides[i];
      const shot = side.shots.at(-1);
      if (!old || shot === undefined || side.shots.length !== old.shots.length + 1) return;
      if (battle.winner !== null && person) playEffect(battle.winner === 0 ? 'won' : 'lost');
      else if (sunkShips(side).length > sunkShips(old).length) playEffect('sunk');
      else playEffect(shipAt(side.fleet, shot) ? 'hit' : 'miss');
    });
  }, [battle, enabled, person]);
}
