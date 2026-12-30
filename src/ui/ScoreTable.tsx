import { AIS } from '../ai/index.ts';
import type { Score } from '../app/scores.ts';

export function ScoreTable({ scores }: { scores: readonly Score[] }) {
  if (scores.length === 0) {
    return <p>No wins yet. Sink a whole fleet and your name goes here.</p>;
  }
  return (
    <table className="scores">
      <thead>
        <tr>
          <th scope="col">Rank</th>
          <th scope="col">Name</th>
          <th scope="col">Shots</th>
          <th scope="col">Opponent</th>
          <th scope="col">Date</th>
        </tr>
      </thead>
      <tbody>
        {scores.map((score, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the rank is what identifies a row
          <tr key={i}>
            <td>{i + 1}</td>
            <td>{score.name}</td>
            <td>{score.shots}</td>
            <td>{AIS[score.opponent].name}</td>
            <td>{score.date}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
