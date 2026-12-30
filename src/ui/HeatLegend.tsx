/** Explains the glow: what it means, and that the ring marks the next target. */
export function HeatLegend() {
  return (
    <p className="legend">
      <span className="legend-ramp" aria-hidden="true" />
      Brighter means a likelier target. A ring marks the likeliest.
    </p>
  );
}
