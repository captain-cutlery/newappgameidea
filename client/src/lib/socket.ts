import { io, Socket } from "socket.io-client";

function resolveServerUrl(): string {
  const fromEnv = import.meta.env.VITE_SERVER_URL as string | undefined;
  if (fromEnv) return fromEnv;
  return `${window.location.protocol}//${window.location.hostname}:3001`;
}

export const socket: Socket = io(resolveServerUrl(), {
  autoConnect: true,
  transports: ["websocket", "polling"],
});
