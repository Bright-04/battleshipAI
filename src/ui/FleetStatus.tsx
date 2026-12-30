import { sunkShips } from '../game/battle.ts';
import { SHIPS, type Side } from '../game/types.ts';
import { ShipShape } from './ShipShape.tsx';

/** Which ships of a side are still afloat. */
export function FleetStatus({ side, label }: { side: Side; label: string }) {
  const sunk = sunkShips(side).map((placement) => placement.ship);
  return (
    <ul className="fleet-status" aria-label={label}>
      {SHIPS.map(({ id, name }) => (
        <li key={id} data-sunk={sunk.includes(id) || undefined}>
          <ShipShape ship={id} />
          <span>
            {name}
            <span className="hidden">{sunk.includes(id) ? ', sunk' : ', afloat'}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
