import { type AiId, isAiId } from '../ai/index.ts';
import { isRecord } from './storage.ts';

export type Settings = {
  opponent: AiId;
  sound: boolean;
  /** Show the AI's targeting scores on your own waters. */
  heatmap: boolean;
  /** The name last entered for a high score. */
  name: string;
};

const DEFAULTS: Settings = { opponent: 'probability', sound: true, heatmap: false, name: '' };

export function readSettings(value: unknown): Settings {
  if (!isRecord(value)) return DEFAULTS;
  const { opponent, sound, heatmap, name } = value;
  return {
    opponent: isAiId(opponent) ? opponent : DEFAULTS.opponent,
    sound: typeof sound === 'boolean' ? sound : DEFAULTS.sound,
    heatmap: typeof heatmap === 'boolean' ? heatmap : DEFAULTS.heatmap,
    name: typeof name === 'string' ? name : DEFAULTS.name,
  };
}
