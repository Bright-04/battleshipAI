import { RotateCw, Shuffle, Trash2 } from 'lucide-react';
import {
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AIS, type AiId } from '../ai/index.ts';
import { shipAt } from '../game/battle.ts';
import { canPlace, cellsOf, isComplete, lengthOf, place, randomFleet } from '../game/fleet.ts';
import {
  type Cell,
  cellAt,
  columnOf,
  type Fleet,
  type Placement,
  rowOf,
  SHIPS,
  type ShipId,
  SIZE,
} from '../game/types.ts';
import { Board, cellUnder } from '../ui/Board.tsx';
import { ShipShape } from '../ui/ShipShape.tsx';
import { TopBar } from '../ui/TopBar.tsx';

/** Pointer travel that turns a press into a drag. */
const DRAG_THRESHOLD = 6;

type Drag = {
  ship: ShipId;
  vertical: boolean;
  /** How many cells behind the bow the ship was grabbed. */
  grip: number;
  from: { x: number; y: number };
  moving: boolean;
  over: Cell | null;
};

/** Where a ship lies when `cell` is `grip` cells behind its bow, pushed back onto the board. */
function placementAt(ship: ShipId, cell: Cell, vertical: boolean, grip = 0): Placement {
  const lastStart = SIZE - lengthOf(ship);
  const clamp = (value: number) => Math.max(0, Math.min(lastStart, value - grip));
  const row = vertical ? clamp(rowOf(cell)) : rowOf(cell);
  const column = vertical ? columnOf(cell) : clamp(columnOf(cell));
  return { ship, start: cellAt(row, column), vertical };
}

/** The drag after the pointer has moved. */
function follow(drag: Drag, { clientX, clientY }: PointerEvent, water: Element): Drag {
  const distance = Math.hypot(clientX - drag.from.x, clientY - drag.from.y);
  if (!drag.moving && distance < DRAG_THRESHOLD) return drag;
  return { ...drag, moving: true, over: cellUnder(water, clientX, clientY) };
}

export function DeployScreen(props: {
  opponent: AiId;
  fleet: Fleet;
  onFleet: (fleet: Fleet) => void;
  onStart: (fleet: Fleet) => void;
}) {
  const { fleet, onFleet } = props;
  const firstMissing = (ships: Fleet) =>
    SHIPS.find(({ id }) => !ships.some((placement) => placement.ship === id))?.id ?? null;

  const [selected, setSelected] = useState<ShipId | null>(() => firstMissing(fleet));
  const [vertical, setVertical] = useState(false);
  const [hover, setHover] = useState<Cell | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [message, setMessage] = useState('');
  const water = useRef<HTMLDivElement>(null);
  /** Whether the last press became a drag. The click that may follow must not act again. */
  const dragged = useRef(false);
  /** Keyboard clicks have no click count, and never belong to a drag. */
  const endsDrag = (event: MouseEvent) => dragged.current && event.detail > 0;

  const placed = fleet.find((placement) => placement.ship === selected);
  const ready = isComplete(fleet);

  const select = (ship: ShipId) => {
    const existing = fleet.find((placement) => placement.ship === ship);
    setSelected(ship);
    if (existing) setVertical(existing.vertical);
    setMessage('');
  };

  /** Places a ship if it fits, and moves on to the next one that is missing. */
  const tryPlace = (placement: Placement): boolean => {
    const name = SHIPS.find((ship) => ship.id === placement.ship)?.name;
    if (!canPlace(fleet, placement)) {
      setMessage(`The ${name} does not fit there.`);
      return false;
    }
    const next = place(fleet, placement);
    onFleet(next);
    setSelected(firstMissing(next));
    setMessage(`${name} placed.`);
    return true;
  };

  const rotate = () => {
    if (!placed) {
      setVertical((old) => !old);
      return;
    }
    const turned = placementAt(placed.ship, placed.start, !placed.vertical);
    if (!canPlace(fleet, turned)) {
      setMessage('There is no room to turn it here.');
      return;
    }
    onFleet(place(fleet, turned));
    setVertical(turned.vertical);
    setMessage('');
  };

  const pressCell = (cell: Cell, event: MouseEvent) => {
    if (endsDrag(event)) return;
    const there = shipAt(fleet, cell);
    if (there && there.ship !== selected) select(there.ship);
    else if (there) rotate();
    else if (selected) tryPlace(placementAt(selected, cell, vertical));
  };

  const grab = (event: ReactPointerEvent, ship: ShipId, isVertical: boolean, grip: number) => {
    dragged.current = false;
    if (event.button !== 0) return;
    // Touch would otherwise keep sending events to the pressed element only.
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const from = { x: event.clientX, y: event.clientY };
    setDrag({ ship, vertical: isVertical, grip, from, moving: false, over: null });
  };

  const latest = useRef({ drag, rotate, tryPlace });
  useEffect(() => {
    latest.current = { drag, rotate, tryPlace };
  });

  const isDragging = drag !== null;
  useEffect(() => {
    if (!isDragging) return;
    const move = (event: PointerEvent) =>
      setDrag((old) => old && water.current && follow(old, event, water.current));
    const drop = (event: PointerEvent) => {
      const { drag: started, tryPlace: put } = latest.current;
      setDrag(null);
      if (!started || !water.current) return;
      // Read the release itself: React may not have drawn the last movement yet.
      const ended = follow(started, event, water.current);
      if (!ended.moving) return;
      dragged.current = true;
      setSelected(ended.ship);
      if (ended.over === null) setMessage('Drop ships on the board.');
      else put(placementAt(ended.ship, ended.over, ended.vertical, ended.grip));
    };
    const cancel = () => setDrag(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [isDragging]);

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'r' || event.ctrlKey || event.metaKey || event.altKey) return;
      if (latest.current.drag) {
        setDrag((old) => old && { ...old, vertical: !old.vertical });
      } else {
        latest.current.rotate();
      }
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, []);

  let trial: Placement | null = null;
  if (drag?.moving) {
    if (drag.over !== null) trial = placementAt(drag.ship, drag.over, drag.vertical, drag.grip);
  } else if (selected && !placed && hover !== null && !shipAt(fleet, hover)) {
    trial = placementAt(selected, hover, vertical);
  }

  const prompt = ready
    ? 'Your fleet is ready. Tap a ship twice to turn it, or drag it somewhere else.'
    : selected
      ? `Place your ${SHIPS.find((ship) => ship.id === selected)?.name}.`
      : '';

  return (
    <>
      <TopBar title="Place your fleet" />
      <div className="deploy">
        <Board
          name="Your waters"
          side={{ fleet, shots: [] }}
          showFleet
          water={water}
          selected={placed}
          onCell={pressCell}
          onHover={setHover}
          onGrab={(cell, event) => {
            const there = shipAt(fleet, cell);
            dragged.current = false;
            if (there) grab(event, there.ship, there.vertical, cellsOf(there)?.indexOf(cell) ?? 0);
          }}
          preview={trial && { placement: trial, fits: canPlace(fleet, trial) }}
        />
        <div className="yard">
          <p className="status" role="status">
            <b>{prompt}</b> {message}
          </p>
          <ul className="dock" aria-label="Your ships">
            {SHIPS.map(({ id, name, length }) => {
              const isPlaced = fleet.some((placement) => placement.ship === id);
              return (
                <li key={id}>
                  <button
                    type="button"
                    className="dock-ship"
                    aria-pressed={selected === id}
                    data-placed={isPlaced || undefined}
                    onClick={(event) => !endsDrag(event) && select(id)}
                    onPointerDown={(event) =>
                      grab(event, id, selected === id ? vertical : false, 0)
                    }
                  >
                    <span className="dock-shape" data-length={length}>
                      <ShipShape ship={id} />
                    </span>
                    <span className="dock-name">
                      {name} <small>{isPlaced ? 'placed' : `${length} squares`}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="tools">
            <button type="button" className="button" onClick={rotate} disabled={!selected}>
              <RotateCw aria-hidden="true" /> Turn
            </button>
            <button
              type="button"
              className="button"
              onClick={() => {
                onFleet(randomFleet(Math.random));
                setSelected(null);
                setMessage('');
              }}
            >
              <Shuffle aria-hidden="true" /> Random
            </button>
            <button
              type="button"
              className="button"
              disabled={fleet.length === 0}
              onClick={() => {
                onFleet([]);
                setSelected('carrier');
                setMessage('');
              }}
            >
              <Trash2 aria-hidden="true" /> Clear
            </button>
          </div>
          <button
            type="button"
            className="button button-primary"
            disabled={!ready}
            onClick={() => props.onStart(fleet)}
          >
            Start against {AIS[props.opponent].name}
          </button>
        </div>
      </div>
    </>
  );
}
