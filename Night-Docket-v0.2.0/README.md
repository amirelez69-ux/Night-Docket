# NIGHT DOCKET — v0.2.0
An original noir deduction party game for 1–5 players, created for the Camelot Studios project. Case: **The Last Broadcast**.

## Update an existing Render deployment
1. Extract this ZIP into a fresh folder.
2. Copy the **contents** of the folder into your existing Night Docket repository, replacing matching files. Include the new `case-original.js` and `public/music/` directory.
3. Commit and push everything to GitHub. Render should deploy automatically if auto-deploy is enabled; otherwise choose Manual Deploy → Deploy latest commit.
4. Reopen your existing Render URL after deployment. Refresh each player’s browser and start a fresh room. Active rooms from the old version will not survive the restart.

For a new Render service, connect the repo as a Node web service and use:
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/health`
- Root directory: blank
- No environment variables or database needed. Render provides `PORT`.
The included `render.yaml` can also be used as a Blueprint.

## What's new
- Three six-minute investigation rounds, with a unanimous ready vote to advance sooner. Votes can be withdrawn before everyone agrees; the timer automatically advances if it expires. Solo players can advance as soon as they're ready.
- Case briefing and suspect dossier beside the evidence on larger screens (stacked on phones).
- Private detective notepad, saved locally per detective and investigation, surviving round changes and page refreshes. A new case starts a fresh notepad.
- **Five authored alternate outcomes** with the same setting and cast, but independently consistent clues, motives, suspects, and proof. A shuffled server-side rotation plays each outcome once in a room before replenishing the deck. New rooms pick randomly. No case answer is sent to the client until results.
- Updated amber/charcoal smoky noir visual style.
- Three original instrumental jukebox tracks, generated for this project: Rain on the Blinds, City Without Sleep, and Closing Time. Click Play to begin; track selection, skip, pause and volume are local to each player. The play queue is uninterrupted by round changes; the tracks repeat in sequence. The bundled MP3s are compressed for inexpensive hosting.

## Local play
Install Node.js 20 or later. Run:
```sh
npm install
npm start
```
Visit http://localhost:3000. Use separate browser profiles or incognito windows for local multiplayer testing.

## How it plays
- Solo: all five leads each round go to you. Party: shuffled leads are divided among players.
- Host starts the room. Each round lasts six minutes; all players can vote to advance as soon as they are ready.
- Share leads and compare them in Discord or the built-in discussion. Your detective notes are private and never transmitted to the server.
- File a suspect, motive and exactly two known evidence cards during the two-minute final verdict phase. Score five for the correct suspect, three for the motive, two per key clue, and up to four for a fast correct suspect and motive.
- The solution is revealed after everyone submits or time expires. Reopen the same room for another version of the mystery.

## Content and files
- `case.js` and `case-original.js`: server-only mystery content (spoilers).
- `server.js`: dependency-free Node server, room authentication, clue distribution, timers, ready votes, audio hosting and scoring.
- `public/`: the responsive browser UI and compressed audio tracks.
- `test/game.test.js`: server and case validation tests. Run `npm test`.

## Prototype limitations
This is still one setting with five authored outcomes, not an unlimited procedural mystery system. Notes are per browser/device; room state remains in server memory and is lost on redeployment, shutdown, or expiration. The game uses a single instance and is designed for trusted friend groups, with no accounts, persistence service, voice chat, public matchmaking or host migration. The vote requires every registered player; if one leaves, the timer still moves the round forward. A public source repository exposes spoilers. Audio is opt-in per player. Live Render deployment and visual browser/device testing are not included.
