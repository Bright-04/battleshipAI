import { Pause, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { AIS, type AiId } from '../ai/index.ts';
import { observe } from '../ai/knowledge.ts';
import type { Settings } from '../app/settings.ts';
import { type Pilots, useAiTurns } from '../app/useAiTurns.ts';
import { useShotSounds } from '../app/useShotSounds.ts';
import { startBattle } from '../game/battle.ts';
import { randomFleet } from '../game/fleet.ts';
import { countShots, type Player } from '../game/types.ts';
import { Board } from '../ui/Board.tsx';
import { FleetStatus } from '../ui/FleetStatus.tsx';
import { HeatLegend } from '../ui/HeatLegend.tsx';
import { HeatToggle } from '../ui/HeatToggle.tsx';
import { TopBar } from '../ui/TopBar.tsx';

const SPEEDS = [
  { name: 'Slow', delay: 1100 },
  { name: 'Normal', delay: 450 },
  { name: 'Fast', delay: 60 },
] as const;

const PLAYERS: readonly Player[] = [0, 1];
const SIDE_NAMES = ['West', 'East'] as const;

const newBattle = () => startBattle(randomFleet(Math.random), randomFleet(Math.random));

export function WatchScreen(props: {
  settings: Settings;
  onChange: (part: Partial<Settings>) => void;
}) {
  const { settings } = props;
  const [battle, setBattle] = useState(newBattle);
  const [pilots, setPilots] = useState<readonly [AiId, AiId]>(['probability', 'genetic']);
  const [delay, setDelay] = useState<number>(SPEEDS[1].delay);
  const [paused, setPaused] = useState(false);
  const over = battle.winner !== null;

  useAiTurns(battle, pilots satisfies Pilots, paused ? null : delay, setBattle);
  useShotSounds(battle, settings.sound, false);

  const title = (player: Player) => `${SIDE_NAMES[player]}, ${AIS[pilots[player]].name}`;
  const restart = () => {
    setBattle(newBattle());
    setPaused(false);
  };

  const headline =
    battle.winner !== null
      ? `${title(battle.winner)}, wins in ${battle.sides[battle.winner === 0 ? 1 : 0].shots.length} shots.`
      : paused
        ? 'Paused.'
        : 'Each AI sees only the results of its own shots.';

  return (
    <>
      <TopBar title="AI vs AI" settings={settings} onChange={props.onChange} />
      <p className="status status-battle" role="status">
        <b>{headline}</b>
      </p>
      <div className="boards boards-even">
        {PLAYERS.map((player) => {
          const side = battle.sides[player];
          const attacker = AIS[pilots[player === 0 ? 1 : 0]];
          return (
            <section className="waters" key={player}>
              <h2>
                <label>
                  {SIDE_NAMES[player]}{' '}
                  <select
                    value={pilots[player]}
                    onChange={(event) => {
                      const id = event.target.value as AiId;
                      setPilots(([west, east]) => (player === 0 ? [id, east] : [west, id]));
                      restart();
                    }}
                  >
                    {Object.values(AIS).map((ai) => (
                      <option key={ai.id} value={ai.id}>
                        {ai.name}
                      </option>
                    ))}
                  </select>
                </label>
                <small>{countShots(side.shots.length)} taken</small>
              </h2>
              <Board
                name={`${SIDE_NAMES[player]} waters`}
                side={side}
                showFleet
                heat={settings.heatmap && !over ? attacker.scores(observe(side)) : undefined}
                sweeping={!over && !paused && battle.turn !== player}
              />
              <FleetStatus side={side} label={`${SIDE_NAMES[player]} ships`} />
            </section>
          );
        })}
      </div>
      <div className="battle-tools">
        {over ? (
          <button type="button" className="button button-primary" onClick={restart}>
            <RotateCcw aria-hidden="true" /> New battle
          </button>
        ) : (
          <button
            type="button"
            className="button button-primary"
            onClick={() => setPaused((old) => !old)}
          >
            {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            {paused ? 'Continue' : 'Pause'}
          </button>
        )}
        <fieldset className="speeds">
          <legend className="hidden">Speed</legend>
          {SPEEDS.map((speed) => (
            <label key={speed.name}>
              <input
                type="radio"
                name="speed"
                checked={delay === speed.delay}
                onChange={() => setDelay(speed.delay)}
              />
              {speed.name}
            </label>
          ))}
        </fieldset>
        <HeatToggle label="Show each AI’s view" settings={settings} onChange={props.onChange} />
        {settings.heatmap && !over && <HeatLegend />}
      </div>
    </>
  );
}
