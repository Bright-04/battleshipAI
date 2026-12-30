import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useMemo,
  useRef,
  useState,
} from 'react';
import { shipAt, sunkShips } from '../game/battle.ts';
import { cellsOf, lengthOf } from '../game/fleet.ts';
import {
  type Cell,
  cellAt,
  cellName,
  columnOf,
  type Placement,
  rowOf,
  SHIPS,
  SIZE,
  type Side,
} from '../game/types.ts';
import { ShipShape } from './ShipShape.tsx';

const INDEXES = Array.from({ length: SIZE }, (_, i) => i);
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

export const shipName = (placement: Placement): string =>
  SHIPS.find((ship) => ship.id === placement.ship)?.name ?? '';

type Props = {
  name: string;
  side: Side;
  /** Draw the ships that are still afloat. */
  showFleet: boolean;
  /** An AI's score for each cell, drawn as a glow. */
  heat?: readonly number[] | undefined;
  /** Turn the sonar sweep, while someone is searching these waters. */
  sweeping?: boolean;
  /** Without it the board is only for reading. */
  onCell?: ((cell: Cell, event: MouseEvent) => void) | undefined;
  onHover?: (cell: Cell | null) => void;
  onGrab?: (cell: Cell, event: PointerEvent) => void;
  /** A ship drawn on trial. */
  preview?: { placement: Placement; fits: boolean } | null;
  selected?: Placement | undefined;
  water?: RefObject<HTMLDivElement | null>;
};

function ShipLayer({ placement, className }: { placement: Placement; className: string }) {
  const length = `${lengthOf(placement.ship) * SIZE}%`;
  return (
    <div
      className={`ship ${className}`}
      style={{
        left: `${columnOf(placement.start) * SIZE}%`,
        top: `${rowOf(placement.start) * SIZE}%`,
        width: placement.vertical ? '10%' : length,
        height: placement.vertical ? length : '10%',
      }}
    >
      <ShipShape ship={placement.ship} vertical={placement.vertical} />
    </div>
  );
}

export function Board(props: Props) {
  const { name, side, showFleet, heat, sweeping, onCell, onHover, onGrab, preview, selected } =
    props;
  const [current, setCurrent] = useState<Cell>(0);
  const cells = useRef<(HTMLButtonElement | null)[]>([]);

  const shots = useMemo(() => new Set(side.shots), [side.shots]);
  const sunk = useMemo(() => sunkShips(side), [side]);
  const hottest = heat ? Math.max(...heat) : 0;
  const last = side.shots.at(-1);

  const describe = (cell: Cell): string => {
    const ship = shipAt(side.fleet, cell);
    const known = ship && (showFleet || sunk.includes(ship)) ? shipName(ship) : null;
    if (!shots.has(cell)) return [cellName(cell), known ?? 'not fired'].join(', ');
    if (!ship) return `${cellName(cell)}, miss`;
    if (sunk.includes(ship)) return `${cellName(cell)}, ${known} sunk`;
    return [cellName(cell), known, 'hit'].filter(Boolean).join(', ');
  };

  const move = (event: KeyboardEvent, cell: Cell) => {
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    const row = rowOf(cell) + step[0];
    const column = columnOf(cell) + step[1];
    if (row < 0 || row >= SIZE || column < 0 || column >= SIZE) return;
    cells.current[cellAt(row, column)]?.focus();
  };

  const previewCells = preview ? (cellsOf(preview.placement) ?? []) : [];

  return (
    <div className="board">
      <div className="edge edge-top" aria-hidden="true">
        {INDEXES.map((i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <div className="edge edge-left" aria-hidden="true">
        {INDEXES.map((i) => (
          <span key={i}>{String.fromCharCode(65 + i)}</span>
        ))}
      </div>
      <div className="water" ref={props.water} data-sweeping={sweeping || undefined}>
        <div className="sweep" aria-hidden="true" />
        {heat && (
          <div className="heat" aria-hidden="true">
            {heat.map((score, cell) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: the index is the cell
                key={cell}
                // Scores lie close together while the AI hunts, so the power spreads them out.
                style={{ opacity: hottest > 0 ? (score / hottest) ** 3 : 0 }}
              />
            ))}
          </div>
        )}
        <div className="ships" aria-hidden="true">
          {side.fleet
            .filter((placement) => showFleet || sunk.includes(placement))
            .map((placement) => (
              <ShipLayer
                key={placement.ship}
                placement={placement}
                className={[
                  sunk.includes(placement) && 'is-sunk',
                  selected?.ship === placement.ship && 'is-selected',
                  preview?.placement.ship === placement.ship && 'is-lifted',
                ]
                  .filter(Boolean)
                  .join(' ')}
              />
            ))}
          {preview && cellsOf(preview.placement) && (
            <ShipLayer placement={preview.placement} className="is-preview" />
          )}
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a table cannot hold the ships behind it */}
        <div className="cells" role="grid" aria-label={name} aria-readonly={!onCell}>
          {INDEXES.map((row) => (
            // biome-ignore lint/a11y/useSemanticElements: rows of the grid above
            <div key={row} className="row" role="row" tabIndex={-1}>
              {INDEXES.map((column) => {
                const cell = cellAt(row, column);
                const score = heat?.[cell] ?? 0;
                const state = shots.has(cell)
                  ? shipAt(side.fleet, cell)
                    ? 'hit'
                    : 'miss'
                  : undefined;
                return (
                  // biome-ignore lint/a11y/useSemanticElements: cells of the grid above
                  <div key={cell} role="gridcell" className="cell-box" tabIndex={-1}>
                    <button
                      type="button"
                      ref={(element) => {
                        cells.current[cell] = element;
                      }}
                      className="cell"
                      aria-label={describe(cell)}
                      aria-disabled={!onCell || shots.has(cell) || undefined}
                      tabIndex={cell === current ? 0 : -1}
                      data-state={state}
                      data-last={cell === last || undefined}
                      data-top={(score > 0 && score === hottest) || undefined}
                      data-preview={
                        previewCells.includes(cell)
                          ? preview?.fits
                            ? 'fits'
                            : 'blocked'
                          : undefined
                      }
                      data-ship={(onGrab && shipAt(side.fleet, cell) !== undefined) || undefined}
                      onClick={(event) => onCell?.(cell, event)}
                      onKeyDown={(event) => move(event, cell)}
                      onFocus={() => {
                        setCurrent(cell);
                        onHover?.(cell);
                      }}
                      onBlur={() => onHover?.(null)}
                      onPointerEnter={(event) => event.pointerType === 'mouse' && onHover?.(cell)}
                      onPointerLeave={(event) => event.pointerType === 'mouse' && onHover?.(null)}
                      onPointerDown={(event) => onGrab?.(cell, event)}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The cell under a point of the screen, or null outside the water. */
export function cellUnder(water: Element, x: number, y: number): Cell | null {
  const box = water.getBoundingClientRect();
  const column = Math.floor(((x - box.left) / box.width) * SIZE);
  const row = Math.floor(((y - box.top) / box.height) * SIZE);
  const inside = column >= 0 && column < SIZE && row >= 0 && row < SIZE;
  return inside ? cellAt(row, column) : null;
}

export const EMPTY_SIDE: Side = { fleet: [], shots: [] };
