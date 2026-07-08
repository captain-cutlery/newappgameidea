import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PlayerList from "../components/PlayerList";
import ResultsList from "../components/ResultsList";
import RoomCodeCard from "../components/RoomCodeCard";
import { useRoom } from "../state/RoomContext";

export default function Host() {
  const { room, error, connected, createRoom, startRound, resetRound, clearError } =
    useRoom();
  const navigate = useNavigate();
  const hasCreated = useRef(false);

  useEffect(() => {
    if (hasCreated.current) return;
    hasCreated.current = true;
    createRoom();
  }, [createRoom]);

  if (!room) {
    return (
      <div className="screen">
        <p className="subtitle pulse">Connecting to server&hellip;</p>
        {!connected && (
          <p className="subtitle">
            Make sure the game server is running (see README) and reachable from this
            device.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="screen">
      {error && (
        <div className="error-banner" onClick={clearError} role="button">
          {error}
        </div>
      )}

      {room.phase === "lobby" && (
        <>
          <h1 className="title">Party Game</h1>
          <RoomCodeCard code={room.code} />
          <PlayerList players={room.players} selfId={null} />
          <div className="stack">
            <button
              className="btn btn-primary"
              disabled={room.players.length === 0}
              onClick={startRound}
            >
              Start Round ({room.players.length} joined)
            </button>
            <button className="btn btn-ghost" onClick={() => navigate("/")}>
              Leave
            </button>
          </div>
        </>
      )}

      {room.phase === "get-ready" && (
        <h1 className="title pulse">Get Ready&hellip;</h1>
      )}

      {room.phase === "live" && (
        <>
          <h1 className="title">BUZZ IN!</h1>
          <div className="card">
            <ResultsList results={room.results} selfId={null} />
          </div>
        </>
      )}

      {room.phase === "results" && (
        <>
          <h1 className="title">Results</h1>
          <div className="card">
            <ResultsList results={room.results} selfId={null} />
          </div>
          <button className="btn btn-primary" onClick={resetRound}>
            Play Again
          </button>
        </>
      )}
    </div>
  );
}
