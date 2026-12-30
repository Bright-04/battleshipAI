import { cellsOf } from './fleet.ts';
import {
  type Battle,
  type Cell,
  type Fleet,
  isOnBoard,
  type Placement,
  type Player,
  type Side,
} from './types.ts';

export const opponentOf = (player: Player): Player => (player === 0 ? 1 : 0);

export function startBattle(first: Fleet, second: Fleet): Battle {
  return {
    sides: [
      { fleet: first, shots: [] },
      { fleet: second, shots: [] },
    ],
    turn: 0,
    winner: null,
  };
}

export function shipAt(fleet: Fleet, cell: Cell): Placement | undefined {
  return fleet.find((placement) => cellsOf(placement)?.includes(cell));
}

export function sunkShips({ fleet, shots }: Side): Placement[] {
  return fleet.filter((placement) => cellsOf(placement)?.every((cell) => shots.includes(cell)));
}

/** Fires for the side whose turn it is. An illegal shot returns the same battle. */
export function fire(battle: Battle, cell: Cell): Battle {
  const { sides, turn, winner } = battle;
  const target = opponentOf(turn);
  if (winner !== null || !isOnBoard(cell) || sides[target].shots.includes(cell)) return battle;

  const hit: Side = { ...sides[target], shots: [...sides[target].shots, cell] };
  const won = sunkShips(hit).length === hit.fleet.length;
  return {
    sides: target === 0 ? [hit, sides[1]] : [sides[0], hit],
    turn: won ? turn : target,
    winner: won ? turn : null,
  };
}
