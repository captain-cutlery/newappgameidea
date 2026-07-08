export type RoomPhase = "lobby" | "get-ready" | "live" | "results";

export interface Player {
  id: string;
  name: string;
}

export interface BuzzResult {
  playerId: string;
  name: string;
  elapsedMs: number;
}

export interface RoomState {
  code: string;
  phase: RoomPhase;
  players: Player[];
  results: BuzzResult[];
  roundStartedAt: number | null;
}
