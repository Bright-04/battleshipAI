import type { Settings } from '../app/settings.ts';

export function HeatToggle(props: {
  label: string;
  settings: Settings;
  onChange: (part: Partial<Settings>) => void;
}) {
  return (
    <label className="switch">
      <input
        type="checkbox"
        checked={props.settings.heatmap}
        onChange={(event) => props.onChange({ heatmap: event.target.checked })}
      />
      {props.label}
    </label>
  );
}
