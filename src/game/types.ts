export const SIZE = 10;
export const CELLS = SIZE * SIZE;

/** A square of the board: row * SIZE + column. */
export type Cell = number;

export type ShipId = 'carrier' | 'battleship' | 'cruiser' | 'submarine' | 'destroyer';

export type ShipKind = { id: ShipId; name: string; length: number };

export const SHIPS: readonly ShipKind[] = [
  { id: 'carrier', name: 'Carrier', length: 5 },
  { id: 'battleship', name: 'Battleship', length: 4 },
  { id: 'cruiser', name: 'Cruiser', length: 3 },
  { id: 'submarine', name: 'Submarine', length: 3 },
  { id: 'destroyer', name: 'Destroyer', length: 2 },
];

/** A ship on the board. `start` is its top or left end. */
export type Placement = { ship: ShipId; start: Cell; vertical: boolean };
export type Fleet = readonly Placement[];

/** One player's waters, with the shots fired at them in order. */
export type Side = { fleet: Fleet; shots: readonly Cell[] };

/** Side 0 moves first. `turn` is the side that fires next. */
export type Player = 0 | 1;
export type Battle = {
  sides: readonly [Side, Side];
  turn: Player;
  winner: Player | null;
};

export const cellAt = (row: number, column: number): Cell => row * SIZE + column;
export const rowOf = (cell: Cell): number => Math.floor(cell / SIZE);
export const columnOf = (cell: Cell): number => cell % SIZE;
export const isOnBoard = (cell: Cell): boolean =>
  Number.isInteger(cell) && cell >= 0 && cell < CELLS;

/** Such as "1 shot" or "17 shots". */
export const countShots = (count: number): string => `${count} ${count === 1 ? 'shot' : 'shots'}`;

/** The name printed on the board's edges, such as B4. */
export const cellName = (cell: Cell): string =>
  `${String.fromCharCode(65 + rowOf(cell))}${columnOf(cell) + 1}`;
