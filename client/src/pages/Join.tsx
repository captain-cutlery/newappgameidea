import { FormEvent, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PlayerList from "../components/PlayerList";
import ResultsList from "../components/ResultsList";
import { useRoom } from "../state/RoomContext";

export default function Join() {
  const [searchParams] = useSearchParams();
  const { room, role, selfId, error, joinRoom, buzz, clearError } = useRoom();
  const [code, setCode] = useState(searchParams.get("code")?.toUpperCase() ?? "");
  const [name, setName] = useState(() => localStorage.getItem("party-game-name") ?? "");
  const [joining, setJoining] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setJoining(true);
    try {
      localStorage.setItem("party-game-name", name);
      await joinRoom(code, name);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Couldn't join that room.");
    } finally {
      setJoining(false);
    }
  }

  if (role !== "player" || !room) {
    return (
      <div className="screen">
        <h1 className="title">Join Game</h1>
        <form className="stack" onSubmit={handleSubmit}>
          <input
            type="text"
            inputMode="text"
            placeholder="ROOM CODE"
            maxLength={4}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            autoCapitalize="characters"
            autoComplete="off"
          />
          <input
            type="text"
            placeholder="Your name"
            maxLength={20}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
          />
          <button className="btn btn-primary" type="submit" disabled={joining}>
            {joining ? "Joining…" : "Join"}
          </button>
          {(formError || error) && (
            <div className="error-banner" onClick={clearError} role="button">
              {formError ?? error}
            </div>
          )}
        </form>
      </div>
    );
  }

  const alreadyBuzzed = room.results.some((r) => r.playerId === selfId);
  const myResult = room.results.find((r) => r.playerId === selfId);
  const myRank = myResult ? room.results.indexOf(myResult) + 1 : null;

  return (
    <div className="screen">
      {room.phase === "lobby" && (
        <>
          <h1 className="title">You're in!</h1>
          <p className="subtitle">Waiting for the host to start the round&hellip;</p>
          <PlayerList players={room.players} selfId={selfId} />
        </>
      )}

      {room.phase === "get-ready" && <h1 className="title pulse">Get Ready&hellip;</h1>}

      {room.phase === "live" && (
        <>
          <p className="subtitle">Tap as fast as you can!</p>
          <button
            className={`buzz-btn ${!alreadyBuzzed ? "live" : ""}`}
            disabled={alreadyBuzzed}
            onClick={buzz}
          >
            {alreadyBuzzed ? "Buzzed!" : "BUZZ"}
          </button>
        </>
      )}

      {room.phase === "results" && (
        <>
          <h1 className="title">
            {myRank === 1 ? "You won! 🎉" : myRank ? `You came #${myRank}` : "Round over"}
          </h1>
          <div className="card">
            <ResultsList results={room.results} selfId={selfId} />
          </div>
          <p className="subtitle">Waiting for the host to start the next round&hellip;</p>
        </>
      )}
    </div>
  );
}
