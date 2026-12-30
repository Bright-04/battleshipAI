import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import type { Settings } from '../app/settings.ts';
import { hrefOf } from '../app/useRoute.ts';

export function TopBar(props: {
  title: string;
  settings?: Settings;
  onChange?: (part: Partial<Settings>) => void;
}) {
  const sound = props.settings?.sound;
  return (
    <header className="top-bar">
      <a className="icon-button" href={hrefOf('home')} aria-label="Back to the start">
        <ArrowLeft aria-hidden="true" />
      </a>
      <h1>{props.title}</h1>
      {sound !== undefined && (
        <button
          type="button"
          className="icon-button"
          aria-label="Sound"
          aria-pressed={sound}
          onClick={() => props.onChange?.({ sound: !sound })}
        >
          {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
      )}
    </header>
  );
}
