import cors from "cors";
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import {
  createRoom,
  disconnectSocket,
  getRoom,
  isHost,
  joinRoom,
  registerBuzz,
  resetRoom,
  startRound,
} from "./rooms";
import type { ClientToServerEvents, ServerToClientEvents } from "./types";

const PORT = Number(process.env.PORT) || 3001;

const app = express();
app.use(cors());
app.get("/health", (_req, res) => res.json({ ok: true }));

const httpServer = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  socket.on("room:create", (ack) => {
    const state = createRoom(socket.id);
    socket.join(state.code);
    ack({ code: state.code });
    io.to(state.code).emit("room:state", state);
  });

  socket.on("room:join", ({ code, name }, ack) => {
    const upperCode = code.trim().toUpperCase();
    const result = joinRoom(upperCode, socket.id, name);
    if ("error" in result) {
      ack({ ok: false, error: result.error });
      return;
    }
    socket.join(upperCode);
    ack({ ok: true });
    io.to(upperCode).emit("room:state", result.room);
  });

  socket.on("room:start", ({ code }) => {
    if (!isHost(code, socket.id)) return;
    const result = startRound(code, () => {
      const state = getRoom(code);
      if (state) io.to(code).emit("room:state", state);
      io.to(code).emit("game:go");
    });
    if ("error" in result) {
      socket.emit("room:error", result.error);
      return;
    }
    io.to(code).emit("room:state", result);
  });

  socket.on("room:reset", ({ code }) => {
    if (!isHost(code, socket.id)) return;
    const result = resetRoom(code);
    if ("error" in result) return;
    io.to(code).emit("room:state", result);
  });

  socket.on("game:buzz", ({ code }) => {
    const result = registerBuzz(code, socket.id);
    if ("error" in result) return;
    io.to(code).emit("room:state", result);
  });

  socket.on("disconnect", () => {
    const outcome = disconnectSocket(socket.id);
    if (!outcome) return;
    if (outcome.hostLeft) {
      io.to(outcome.code).emit("room:closed");
    } else if (outcome.state) {
      io.to(outcome.code).emit("room:state", outcome.state);
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`Party game server listening on http://localhost:${PORT}`);
});
