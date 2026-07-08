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

export interface ServerToClientEvents {
  "room:state": (state: RoomState) => void;
  "room:error": (message: string) => void;
  "room:closed": () => void;
  "game:go": () => void;
}

export interface ClientToServerEvents {
  "room:create": (ack: (res: { code: string }) => void) => void;
  "room:join": (
    payload: { code: string; name: string },
    ack: (res: { ok: true } | { ok: false; error: string }) => void
  ) => void;
  "room:start": (payload: { code: string }) => void;
  "room:reset": (payload: { code: string }) => void;
  "game:buzz": (payload: { code: string }) => void;
}
