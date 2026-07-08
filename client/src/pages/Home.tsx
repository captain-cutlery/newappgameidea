import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="screen">
      <h1 className="title">Party Game</h1>
      <p className="subtitle">
        Put this screen on the TV, then everyone else joins from their own phone. First to
        buzz in wins the round.
      </p>
      <div className="stack">
        <button className="btn btn-primary" onClick={() => navigate("/host")}>
          Host on this screen
        </button>
        <button className="btn btn-secondary" onClick={() => navigate("/join")}>
          Join a game
        </button>
      </div>
    </div>
  );
}
