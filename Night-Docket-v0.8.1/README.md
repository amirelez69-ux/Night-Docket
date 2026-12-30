# NIGHT DOCKET — v0.4.0
An original 1940s noir deduction party game for 1–5 players, created for the Camelot Studios project.

## Update your existing Render deployment
1. Extract the ZIP into a fresh folder.
2. Copy the **contents** into your existing Night Docket GitHub repository, replacing matching files. Include the new `case-alternates.js`, keep `case-archive.js` and `public/assets/detective-office.webp`, and keep the included `public/music/` directory.
3. Commit and push everything to GitHub. Render deploys automatically if auto-deploy is enabled; otherwise choose Manual Deploy → Deploy latest commit.
4. On your existing Render URL, refresh each player's browser after the deployment finishes and start a fresh room. Active rooms from the last version will not survive the restart.

For a new Render service, connect the repo as a Node web service:
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/health`
- Root directory: blank
- No environment variables or database needed; Render supplies `PORT`.
The included `render.yaml` can also be used as a Blueprint.

## The 1948–49 Bellweather case archive
Eight distinct mysteries, nineteen playable authored outcomes, 285 individual evidence cards across the outcomes. All are original fictional cases, with unique casts, motives, clue chains and solutions.
- **001 — The Last Broadcast:** a stolen radio-station audit envelope. Five alternate outcomes.
- **002 — The Glass Orchid:** a museum sculpture replaced with a forgery. Two alternate outcomes.
- **003 — A Ticket to Nowhere:** a witness misdirected before a hearing. Two alternate outcomes.
- **004 — The Silent Screen:** a film premiere derailed by a missing reel. Two alternate outcomes.
- **005 — A Shadow in Room 614:** an anonymous blackmail demand. Two alternate outcomes.
- **006 — The Ashes of Pier Nine:** cargo records and a suspicious insurance claim. Two alternate outcomes.
- **007 — The Gilded Promise:** a charity benefit's missing funds. Two alternate outcomes.
- **008 — The Clockwork Alibi:** confidential patent drawings leaked to a rival. Two alternate outcomes.

The host can choose a case in the lobby; solo players can choose directly on the intro. Surprise mode selects cases not yet played in the current room, until all eight have appeared. A new room starts fresh. The Last Broadcast retains all five changing culprits and a rotation without repeats until its five variants are exhausted. Each of the seven additional cases now has two independently authored solutions with different culprits, motives and evidence. The game rotates through a case family’s outcomes without repeats until the family has been exhausted, and avoids immediately repeating the previous outcome.

## Visual and gameplay changes
- v0.4.0: darker, heavier typewriter ink and slightly larger evidence and briefing text; softer notebook ruling; a two-loop metal wire paperclip; a more prominent brass scorecard with a 16-point maximum and a breakdown of suspect, motive, evidence and speed points.
- Original cinematic photographic noir detective office background (optimized local WebP asset), typewriter-style typography, charcoal and aged paper dossiers, brass jukebox details, confidential stamps, and refreshed case archive controls.
- Three six-minute rounds. Unanimous votes can move the room forward early, or the clock advances automatically. Two-minute final verdicts.
- Case briefing/suspects remain beside evidence on desktop (stacked on narrower screens).
- Private detective notes saved locally per browser and investigation; they persist across rounds and refreshes.
- Existing original music tracks remain unchanged: Rain on the Blinds, City Without Sleep, Closing Time. Click Play to start your own jukebox stream. Music remains uninterrupted during room changes.
- Each round contains five private leads distributed randomly. Share leads and compare evidence. In the verdict, choose the responsible suspect, motive and exactly two known pieces of evidence. Score five for suspect, three for motive, two per key clue, and up to four for speed.

## Local play and tests
Install Node.js 20 or later. Run:
```sh
npm install
npm start
```
Visit http://localhost:3000. Use separate browser profiles or incognito windows for local multiplayer testing. Run `npm test` to validate the server, case structure, all eight mysteries and nineteen outcomes, per-case non-repeat rotations, scoring, timer expiry, voting, privacy, catalog, and assets.

## Prototype limitations
The case settings have a finite set of authored outcomes, not unlimited AI-generated mysteries. Surprise rotation and per-case variant history live in the current room's server memory; a new room or restart resets them. Notes are stored on the device. There is no login, account database, voice chat, matchmaking, or host migration. If a registered player leaves, the timer still moves the round forward. The game's source code contains case spoilers; consider a private repo. The visuals use a system Courier-style font so no external font download is required. Live Render and visual browser/device testing are not included.

### v0.5.0 — Deduction desk
The shared evidence wall lets detectives connect known leads to suspects as supporting suspicion, supporting an alibi, or needing investigation. Pinning a private lead shares it with the room. Connections are player theories, not correctness hints. Each detective can remove their own links. The wall persists through rounds and resets for the next case. Optional final reasoning is revealed with standings and does not change scoring. Existing case archive, music and timers are unchanged.

### v0.6.0 — Detective's Toolkit
One unique random single-use technique per detective at case start. Perception is multiplayer only. Interviews are available for all five suspects; two statements per outcome are specifically authored against existing documents, the other three are introductory dossier statements. Present a known document to open an interview, then challenge it with a matching source. Statements can be pinned and shared, but are not scored as key evidence. Four information cards preview a next-round document in solo (use before the last round); in multiplayer they recover released unknown documents. Lie Detector is a fictional statement-level assessment, not a guilt detector. Solo room sharing and discussion are disabled, including server-side. No accounts or external services required.

## 0.7.0
Field manual, guided practice tutorial, inspectable illustrated technique cards, improved action contrast and target eligibility. Tutorial is a local guided simulation, not a live room.

## 0.8.0
Cross-Examination can select unopened witnesses; the card records their statement and reviews its source. Final-round evidence revised across all 19 outcomes to separate identity, motive and physical evidence. Dossier sections collapse independently and preserve their open state during live updates. Mobile header wraps without a fixed height. Browser navigation was blocked in the build environment, so verify the responsive layout on a real device.
