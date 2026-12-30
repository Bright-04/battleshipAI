import { type AiId, isAiId } from '../ai/index.ts';
import { sunkShips } from '../game/battle.ts';
import { isComplete } from '../game/fleet.ts';
import { type Battle, type Cell, type Fleet, isOnBoard, SHIPS, type Side } from '../game/types.ts';
import { isRecord } from './storage.ts';

export type Game = { opponent: AiId; battle: Battle };

/** Only what cannot be worked out: the turn and the winner follow from the shots. */
export function writeGame({ opponent, battle: { sides } }: Game) {
  return {
    opponent,
    fleets: sides.map((side) => side.fleet),
    shots: sides.map((side) => side.shots),
  };
}

function isFleet(value: unknown): value is Fleet {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isRecord(item) &&
        SHIPS.some((ship) => ship.id === item.ship) &&
        typeof item.start === 'number' &&
        typeof item.vertical === 'boolean',
    ) &&
    isComplete(value)
  );
}

function isShots(value: unknown): value is Cell[] {
  return (
    Array.isArray(value) &&
    value.every((cell) => typeof cell === 'number' && isOnBoard(cell)) &&
    new Set(value).size === value.length
  );
}

/** Rebuilds a stored battle, or returns null when it could not have happened. */
export function readGame(value: unknown): Game | null {
  if (!isRecord(value) || !Array.isArray(value.fleets) || !Array.isArray(value.shots)) return null;
  const [ourFleet, theirFleet] = value.fleets;
  const [atUs, atThem] = value.shots;
  if (!isAiId(value.opponent) || !isFleet(ourFleet) || !isFleet(theirFleet)) return null;
  if (!isShots(atUs) || !isShots(atThem)) return null;
  const lead = atThem.length - atUs.length;
  if (lead !== 0 && lead !== 1) return null;

  const sides: [Side, Side] = [
    { fleet: ourFleet, shots: atUs },
    { fleet: theirFleet, shots: atThem },
  ];
  const isLost = (side: Side) => sunkShips(side).length === side.fleet.length;
  const winner = isLost(sides[1]) ? 0 : isLost(sides[0]) ? 1 : null;
  return {
    opponent: value.opponent,
    battle: { sides, winner, turn: winner ?? (lead === 1 ? 1 : 0) },
  };
}
