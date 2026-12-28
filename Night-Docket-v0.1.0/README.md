# NIGHT DOCKET — v0.1.0
An original text-first noir deduction party game for 1–5 players, created for the Camelot Studios project. First case: **The Last Broadcast**.

## Deploy on Render using GitHub
1. Extract this ZIP into a new folder. Create a new GitHub repository (private or public).
2. Upload the **contents** of the extracted folder to the repository root. The root must contain `package.json`, `server.js`, `case.js`, `render.yaml`, and the `public/` directory.
3. Commit and push the files.
4. In Render, create a Node web service from that repository. Use:
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check path: `/health`
   - No environment variables or database required. Render provides `PORT`.
   Alternatively, deploy the included Blueprint (`render.yaml`).
5. Open the service's public URL. Host a room, send your room code or copy the invite link, then start when everybody is ready.

A free instance may take time to wake up. The prototype stores rooms in server memory, so restarts, redeployments, and instance shutdowns erase active games. Use a single server instance; this version has no cross-instance synchronization.

## Local play
Install Node.js 20 or later, then run:
```sh
npm install
npm start
```
Visit http://localhost:3000. For local multiplayer testing open separate browser profiles or incognito windows, because each browser profile retains one detective pass.

## How it plays
- Solo: all five leads each round go to you. Party: the leads are shuffled and divided among players.
- Host starts a room, with three 90-second rounds (the host may advance early). Discuss clues on Discord or in the built-in text discussion. Share individual leads or all leads.
- Each detective files a private, irreversible verdict in the 2-minute finale: suspect, motive, and exactly two pieces of known evidence.
- Scoring: 5 suspect, 3 motive, 2 per key clue; accurate suspect and motive get a 0–4 point speed bonus.
- The game reveals the solution after all players submit or time expires. Replay returns to the lobby with the same mystery, so fresh cases are the next content priority.

## Content and files
- `case.js`: the complete authored mystery (read this only if you don't mind spoilers).
- `server.js`: dependency-free Node server, room authentication, clue distribution, deadlines and scoring.
- `public/`: responsive browser interface with CSS-only noir styling. No music, external assets, API keys, or third-party dependencies.
- `test/game.test.js`: automated server-flow tests. Run `npm test`.

## Prototype scope / limitations
One authored mystery, not procedural or AI-generated. Questions are free-form discussion rather than a mandatory turn-by-turn mechanic. No accounts, persistence, voice chat, public matchmaking, or host migration yet. The game is designed for small trusted friend groups. Private clues and solutions are kept server-side until authorized; a public source repository exposes the case answer to anyone who reads it. Players should avoid opening the source case until they have played. Responsive CSS is included; live Render deployment and multi-device UI testing are not part of this ZIP.
