import { lengthOf } from '../game/fleet.ts';
import type { ShipId } from '../game/types.ts';

/** Drawings seen from above, bow to the left, in units of 40 per cell. */
const DRAWINGS: Record<ShipId, React.ReactNode> = {
  carrier: (
    <>
      <path className="hull" d="M5 13 22 7H120l14-4h42l12 6v22l-8 6H26L5 29Z" />
      <path className="deck" d="M12 15 25 11H122l14-4h38l9 5v16l-6 5H28L12 27Z" />
      <path className="mark" d="M22 27 150 11" strokeDasharray="9 6" />
      <path className="mark" d="M16 21h70" />
      <rect className="part" x="112" y="26" width="28" height="9" rx="2" />
      <rect className="dark" x="119" y="28" width="7" height="5" />
      <rect className="dark" x="60" y="29" width="16" height="5" />
      <rect className="dark" x="152" y="26" width="16" height="6" />
    </>
  ),
  battleship: (
    <>
      <path
        className="hull"
        d="M4 20C22 9 44 7 70 7h68c10 0 17 6 18 13-1 7-8 13-18 13H70C44 33 22 31 4 20Z"
      />
      <path
        className="deck"
        d="M16 20c16-7 34-9 54-9h66c8 0 13 4 14 9-1 5-6 9-14 9H70c-20 0-38-2-54-9Z"
      />
      <path className="gun" d="M44 17H26m18 6H26M66 17H50m16 6H50M124 17h18m-18 6h18" />
      <circle className="part" cx="46" cy="20" r="6.5" />
      <circle className="part" cx="67" cy="20" r="6.5" />
      <circle className="part" cx="122" cy="20" r="6.5" />
      <rect className="part" x="80" y="12" width="28" height="16" rx="4" />
      <circle className="dark" cx="87" cy="20" r="3.5" />
      <ellipse className="dark" cx="100" cy="20" rx="4.5" ry="3.5" />
    </>
  ),
  cruiser: (
    <>
      <path
        className="hull"
        d="M4 20C18 11 34 9 52 9h52c7 0 11 5 12 11-1 6-5 11-12 11H52C34 31 18 29 4 20Z"
      />
      <path
        className="deck"
        d="M15 20c12-6 24-7 37-7h50c6 0 9 3 10 7-1 4-4 7-10 7H52c-13 0-25-1-37-7Z"
      />
      <path className="gun" d="M38 18H22m16 4H22M92 18h14m-14 4h14" />
      <circle className="part" cx="39" cy="20" r="5.5" />
      <circle className="part" cx="92" cy="20" r="5.5" />
      <rect className="part" x="50" y="13" width="14" height="14" rx="3" />
      <circle className="dark" cx="71" cy="20" r="3.5" />
      <circle className="dark" cx="80" cy="20" r="3.5" />
    </>
  ),
  submarine: (
    <>
      <path className="hull" d="M98 20l12-11h5v22h-5Z" />
      <path
        className="hull"
        d="M4 20c0-6 8-9 20-9h52c18 0 32 5 40 9-8 4-22 9-40 9H24C12 29 4 26 4 20Z"
      />
      <path
        className="deck"
        d="M12 20c0-3 6-5 14-5h50c10 0 18 2 25 5-7 3-15 5-25 5H26c-8 0-14-2-14-5Z"
      />
      <path className="hull" d="M42 7h6v26h-6Z" />
      <rect className="part" x="38" y="14" width="22" height="12" rx="6" />
      <circle className="dark" cx="45" cy="20" r="2.5" />
      <path className="mark" d="M68 20h22" strokeDasharray="4 4" />
    </>
  ),
  destroyer: (
    <>
      <path
        className="hull"
        d="M4 20C14 12 24 11 36 11h32c5 0 8 4 9 9-1 5-4 9-9 9H36C24 29 14 28 4 20Z"
      />
      <path
        className="deck"
        d="M13 20c8-5 15-5 23-5h31c4 0 6 2 7 5-1 3-3 5-7 5H36c-8 0-15 0-23-5Z"
      />
      <path className="gun" d="M27 20H15" />
      <circle className="part" cx="28" cy="20" r="4.5" />
      <rect className="part" x="37" y="14.5" width="12" height="11" rx="3" />
      <circle className="dark" cx="56" cy="20" r="3" />
      <path className="mark" d="M65 16v8" />
    </>
  ),
};

export function ShipShape({ ship, vertical = false }: { ship: ShipId; vertical?: boolean }) {
  const length = lengthOf(ship) * 40;
  return (
    <svg
      className="ship-shape"
      viewBox={vertical ? `0 0 40 ${length}` : `0 0 ${length} 40`}
      aria-hidden="true"
    >
      <g transform={vertical ? 'matrix(0 1 1 0 0 0)' : undefined}>{DRAWINGS[ship]}</g>
    </svg>
  );
}
