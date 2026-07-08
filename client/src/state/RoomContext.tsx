import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { socket } from "../lib/socket";
import type { RoomState } from "../lib/types";

type Role = "none" | "host" | "player";

interface RoomContextValue {
  selfId: string | null;
  role: Role;
  room: RoomState | null;
  error: string | null;
  connected: boolean;
  createRoom: () => Promise<string>;
  joinRoom: (code: string, name: string) => Promise<void>;
  startRound: () => void;
  resetRound: () => void;
  buzz: () => void;
  clearError: () => void;
}

const RoomContext = createContext<RoomContextValue | null>(null);

export function RoomProvider({ children }: { children: ReactNode }) {
  const [selfId, setSelfId] = useState<string | null>(socket.id ?? null);
  const [role, setRole] = useState<Role>("none");
  const [room, setRoom] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(socket.connected);

  useEffect(() => {
    const onConnect = () => {
      setSelfId(socket.id ?? null);
      setConnected(true);
    };
    const onDisconnect = () => setConnected(false);
    const onState = (state: RoomState) => setRoom(state);
    const onError = (message: string) => setError(message);
    const onClosed = () => {
      setRoom(null);
      setRole("none");
      setError("The host closed this room.");
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("room:state", onState);
    socket.on("room:error", onError);
    socket.on("room:closed", onClosed);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("room:state", onState);
      socket.off("room:error", onError);
      socket.off("room:closed", onClosed);
    };
  }, []);

  const createRoom = useCallback(() => {
    return new Promise<string>((resolve) => {
      socket.emit("room:create", ({ code }: { code: string }) => {
        setRole("host");
        resolve(code);
      });
    });
  }, []);

  const joinRoom = useCallback((code: string, name: string) => {
    return new Promise<void>((resolve, reject) => {
      socket.emit(
        "room:join",
        { code, name },
        (res: { ok: true } | { ok: false; error: string }) => {
          if (res.ok) {
            setRole("player");
            resolve();
          } else {
            reject(new Error(res.error));
          }
        }
      );
    });
  }, []);

  const startRound = useCallback(() => {
    if (room) socket.emit("room:start", { code: room.code });
  }, [room]);

  const resetRound = useCallback(() => {
    if (room) socket.emit("room:reset", { code: room.code });
  }, [room]);

  const buzz = useCallback(() => {
    if (room) socket.emit("game:buzz", { code: room.code });
  }, [room]);

  const clearError = useCallback(() => setError(null), []);

  return (
    <RoomContext.Provider
      value={{
        selfId,
        role,
        room,
        error,
        connected,
        createRoom,
        joinRoom,
        startRound,
        resetRound,
        buzz,
        clearError,
      }}
    >
      {children}
    </RoomContext.Provider>
  );
}

export function useRoom(): RoomContextValue {
  const ctx = useContext(RoomContext);
  if (!ctx) throw new Error("useRoom must be used within a RoomProvider");
  return ctx;
}
