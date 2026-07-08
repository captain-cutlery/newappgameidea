import type { Player } from "../lib/types";

export default function PlayerList({
  players,
  selfId,
}: {
  players: Player[];
  selfId: string | null;
}) {
  if (players.length === 0) {
    return <p className="subtitle">Waiting for players to join&hellip;</p>;
  }

  return (
    <div className="player-grid">
      {players.map((p) => (
        <span key={p.id} className={`chip ${p.id === selfId ? "me" : ""}`}>
          {p.name}
        </span>
      ))}
    </div>
  );
}
