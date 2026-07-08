import type { BuzzResult } from "../lib/types";

export default function ResultsList({
  results,
  selfId,
}: {
  results: BuzzResult[];
  selfId: string | null;
}) {
  return (
    <ul className="results-list">
      {results.map((r, i) => (
        <li key={r.playerId} className={r.playerId === selfId ? "me" : ""}>
          <span className="rank">#{i + 1}</span>
          <span>{r.name}</span>
          <span>{(r.elapsedMs / 1000).toFixed(2)}s</span>
        </li>
      ))}
    </ul>
  );
}
