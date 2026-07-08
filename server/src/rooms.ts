import type { BuzzResult, Player, RoomPhase, RoomState } from "./types";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 4;
const GET_READY_MIN_MS = 1500;
const GET_READY_MAX_MS = 4000;

interface Room extends RoomState {
  hostSocketId: string;
  buzzedPlayerIds: Set<string>;
  readyTimer: ReturnType<typeof setTimeout> | null;
}

interface SocketLocation {
  code: string;
  playerId: string | null;
  isHost: boolean;
}

const rooms = new Map<string, Room>();
const socketLocations = new Map<string, SocketLocation>();

function generateCode(): string {
  let code: string;
  do {
    code = Array.from(
      { length: CODE_LENGTH },
      () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
    ).join("");
  } while (rooms.has(code));
  return code;
}

function toPublicState(room: Room): RoomState {
  return {
    code: room.code,
    phase: room.phase,
    players: room.players,
    results: room.results,
    roundStartedAt: room.roundStartedAt,
  };
}

export function createRoom(hostSocketId: string): RoomState {
  const code = generateCode();
  const room: Room = {
    code,
    phase: "lobby",
    players: [],
    results: [],
    roundStartedAt: null,
    hostSocketId,
    buzzedPlayerIds: new Set(),
    readyTimer: null,
  };
  rooms.set(code, room);
  socketLocations.set(hostSocketId, { code, playerId: null, isHost: true });
  return toPublicState(room);
}

export function joinRoom(
  code: string,
  socketId: string,
  name: string
): { room: RoomState; player: Player } | { error: string } {
  const room = rooms.get(code);
  if (!room) return { error: "That room code doesn't exist." };
  if (room.phase !== "lobby")
    return { error: "This game already started. Ask the host for a new room." };
  const trimmed = name.trim().slice(0, 20);
  if (!trimmed) return { error: "Enter a name." };
  if (room.players.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
    return { error: "Someone already has that name." };
  }

  const player: Player = { id: socketId, name: trimmed };
  room.players.push(player);
  socketLocations.set(socketId, { code, playerId: player.id, isHost: false });
  return { room: toPublicState(room), player };
}

export function getRoom(code: string): RoomState | undefined {
  const room = rooms.get(code);
  return room ? toPublicState(room) : undefined;
}

export function isHost(code: string, socketId: string): boolean {
  return rooms.get(code)?.hostSocketId === socketId;
}

export function startRound(
  code: string,
  onGo: () => void
): RoomState | { error: string } {
  const room = rooms.get(code);
  if (!room) return { error: "Room not found." };
  if (room.players.length === 0) return { error: "Need at least one player to start." };

  room.phase = "get-ready";
  room.results = [];
  room.roundStartedAt = null;
  room.buzzedPlayerIds.clear();
  if (room.readyTimer) clearTimeout(room.readyTimer);

  const delay = GET_READY_MIN_MS + Math.random() * (GET_READY_MAX_MS - GET_READY_MIN_MS);
  room.readyTimer = setTimeout(() => {
    room.phase = "live";
    room.roundStartedAt = Date.now();
    room.readyTimer = null;
    onGo();
  }, delay);

  return toPublicState(room);
}

export function registerBuzz(
  code: string,
  socketId: string
): RoomState | { error: string } {
  const room = rooms.get(code);
  if (!room) return { error: "Room not found." };
  if (room.phase !== "live" || room.roundStartedAt === null) {
    return { error: "No active round." };
  }
  if (room.buzzedPlayerIds.has(socketId)) return toPublicState(room);

  const player = room.players.find((p) => p.id === socketId);
  if (!player) return { error: "You're not in this room." };

  room.buzzedPlayerIds.add(socketId);
  const result: BuzzResult = {
    playerId: player.id,
    name: player.name,
    elapsedMs: Date.now() - room.roundStartedAt,
  };
  room.results.push(result);
  room.results.sort((a, b) => a.elapsedMs - b.elapsedMs);

  if (room.buzzedPlayerIds.size >= room.players.length) {
    room.phase = "results";
  }

  return toPublicState(room);
}

export function resetRoom(code: string): RoomState | { error: string } {
  const room = rooms.get(code);
  if (!room) return { error: "Room not found." };
  if (room.readyTimer) clearTimeout(room.readyTimer);
  room.phase = "lobby";
  room.results = [];
  room.roundStartedAt = null;
  room.buzzedPlayerIds.clear();
  return toPublicState(room);
}

export function disconnectSocket(
  socketId: string
): { code: string; hostLeft: boolean; state: RoomState | null } | null {
  const location = socketLocations.get(socketId);
  if (!location) return null;
  socketLocations.delete(socketId);

  const room = rooms.get(location.code);
  if (!room) return null;

  if (location.isHost) {
    if (room.readyTimer) clearTimeout(room.readyTimer);
    rooms.delete(location.code);
    return { code: location.code, hostLeft: true, state: null };
  }

  room.players = room.players.filter((p) => p.id !== socketId);
  room.buzzedPlayerIds.delete(socketId);
  return { code: location.code, hostLeft: false, state: toPublicState(room) };
}

export function getRoomPhase(code: string): RoomPhase | undefined {
  return rooms.get(code)?.phase;
}
