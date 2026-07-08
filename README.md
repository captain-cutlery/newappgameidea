# Party Game — PWA Starter Template

A Jackbox-style party game starter: one big screen (TV, laptop, tablet) hosts the game,
and everyone else joins as a "controller" from their own phone's browser — no app store,
no install required, though it *can* be installed to the home screen as a real app since
it's a PWA.

This repo is a **template**, not a finished game. It ships with one working mini-game
("Buzz In" — a reaction-time buzzer round) that demonstrates the full architecture:
room codes, QR-code joining, a live player lobby, and real-time state sync between the
host screen and every player's phone. Swap the buzzer round for your own game logic and
keep the rest.

## How it works

- **`client/`** — Vite + React + TypeScript, configured as an installable PWA
  ([vite-plugin-pwa](https://vite-pwa-org.netlify.app/)). Three screens:
  - `/` — landing page (Host or Join)
  - `/host` — the big screen: room code + QR, player list, game state
  - `/join` — the phone controller: enter a code, then play
- **`server/`** — a small Node/Express + [Socket.IO](https://socket.io/) server that owns
  all room/game state in memory and pushes updates to every connected client in real
  time.

Rooms, players, and round results all live on the server; the client is a thin, mostly
stateless view over whatever `room:state` event it last received. That's the pattern to
follow when you build out real game logic: server decides what happened, clients render it.

## Getting started

Requires Node 18+.

```bash
npm install     # installs both client/ and server/ workspaces
npm run dev     # runs the server (port 3001) and client (port 5173) together
```

Open `http://localhost:5173` — that's your host screen. Open it again in another tab (or
on your phone) and hit "Join a game" to act as a player.

## Testing on an actual Android phone

The dev server needs to be reachable from your phone, so your phone and computer must be
on the **same Wi-Fi network**.

1. Run `npm run dev`. Vite will print a `Network:` URL like `http://192.168.1.23:5173/`.
2. On your computer, open that network URL (or `localhost:5173`) and click **Host on this
   screen** — this is what you'd cast to a TV in a real game night.
3. On your Android phone's browser, open the same network URL, tap **Join a game**, and
   scan the QR code shown on the host screen (or type the 4-letter code).
4. To install it as an app: open the site in Chrome on Android, tap the **⋮** menu, then
   **"Add to Home screen" / "Install app"**. It'll launch full-screen with its own icon,
   just like a native app.

If your phone can't reach the dev server, check that your computer's firewall allows
inbound connections on ports `5173` and `3001`.

### Pointing the client at a different server

By default the client guesses the Socket.IO server lives at
`http://<same-hostname-you-loaded-the-page-from>:3001`. To override this (e.g. once
you deploy the server somewhere else), set `VITE_SERVER_URL` before building:

```bash
VITE_SERVER_URL=https://your-server.example.com npm run build -w client
```

## Building your own game on top of this

1. **Server**: `server/src/rooms.ts` holds the in-memory room/game state machine
   (`lobby → get-ready → live → results`) and `server/src/types.ts` defines the
   socket event contract. Extend `RoomState`/the event types with whatever your game
   needs, and add the matching logic in `server/src/index.ts`.
2. **Client**: `client/src/state/RoomContext.tsx` is the single source of truth for room
   state on the client and exposes actions (`startRound`, `buzz`, etc.) to call into the
   server. `client/src/pages/Host.tsx` and `Join.tsx` branch on `room.phase` to render the
   right screen for each side — add new phases/screens there for your game's flow.
3. **Icons/branding**: swap `client/public/icons/*.png` and the `manifest` block in
   `client/vite.config.ts` (name, colors) for your own game's branding.

## Deploying

- **Client**: `npm run build -w client` outputs a static site in `client/dist/` —
  deploy it anywhere that serves static files (Vercel, Netlify, Cloudflare Pages, S3,
  etc.). It uses `HashRouter`, so no server-side routing config is needed.
- **Server**: `npm run build -w server` compiles to `server/dist/`; run it with
  `node server/dist/index.js` (or `npm start -w server`) on any Node host that can hold a
  persistent WebSocket connection (a serverless/edge platform won't work for the
  Socket.IO server as written). Set `PORT` as needed, and lock down CORS in
  `server/src/index.ts` (currently `origin: "*"` for easy local development) to your
  deployed client's origin.
