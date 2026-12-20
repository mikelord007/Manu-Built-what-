---
title: "Build Party"
description: "a multiplayer 3D game creator in the browser: friends open one link, walk around a shared island as avatars, point at things and tell their own AI agents what to build, then press Play and play the game they made, with every world saved, forkable, and remixable on Archil"
date: "2026-12-15"
category: ai
image: "/images/build-party.jpg"
imageAspect: "16 / 10"
detailMedia: "/images/build-party-detail.jpg"
detailAspect: "1800 / 1126"
liveUrl: "https://build-party.vercel.app"
winner: true
githubUrl: "https://github.com/mikelord007/build-party"
---

Four friends open one link and land on the same 3D island as avatars. Each has a personal AI agent. You point at a hill and say "build a castle here", someone else asks for a dragon to circle it, and a third person wants a forest behind the village. Then everyone presses Play and the thing you built together becomes a game: a treasure hunt, a kart race, a dragon to ride.

Worlds are saved on every change, and can be forked, published, and remixed by strangers.

Built for a hackathon in three days, on **Archil** disks and sandboxes. The live link is a front door to a game server running on my PC, so when the PC is off it shows a "taking a nap" page instead.

---

## Telling an agent what to build

A new world starts from one sentence. Claude plans it as several separate pieces, each built by its own job, so the island fills in while you watch.

- **Spatial context.** "Build a castle here" uses the spot you pointed at, even if you walk away. "Paint this one gold" changes only the selected object.
- **Clarifying questions.** Ask to "paint the tower blue" when there are two towers, and numbered tags appear on the candidates for you to click.
- **A catalogue, and anything outside it.** There are 75 ready-made pieces and 26 kinds of procedural structures (castles with usable entrances, bridges, race tracks, farms, rides). Ask for something that isn't there, like a tractor, and Claude assembles a low-poly one from basic shapes.
- **Alternatives.** "Give me three castles" builds three in parallel. You preview each, and only the one you choose enters the world.
- **Drivable things.** Anything you'd ride or drive works: walk up, press `E`, steer with `WASD`. Tractors are slow, boats stay on water, planes fly.

You can also build by hand with move, rotate, and scale handles and a terrain brush.

## From prompt to world

Agents never write to the world directly. Each request goes through the same steps:

1. **Plan.** Claude answers with a strict tool schema, with the world passed in as data.
2. **Resolve.** Placement is cleared of avatars, and terrain is flattened or ramped where needed.
3. **Build.** A fixed set of worker tools runs in a sandbox with the world mounted read-only: generate the structure, validate it, render a preview, and simulate whether the entrance is usable.
4. **Repair.** Failed checks go back to the model, a bounded number of times.
5. **Commit.** One commit service is the only writer. It stores the files, writes an immutable manifest, and advances the world's head in a single transaction.

Behaviours are validated data, not code: events, conditions, state, and a closed set of actions, run by a budgeted deterministic interpreter on the server. The server also decides movement, rounds, and scores.

## Four people, one world

Edits by people and edits by agents go through the same commit service. When two edits touch the same thing, compatible ones both survive, and a real clash (two colours for one tower) puts a plain-language card in front of the people involved.

Undo is per person. It reverses your own changes and your agent's, never someone else's, and it survives a refresh.

## What Archil does

- **One disk per world.** Files are stored by content hash, with an immutable manifest per version. PostgreSQL decides which manifest is current.
- **Sandboxes for agent tools,** with the world disk mounted read-only. No keys go in, and outputs are hash-checked on the way out.
- **Named saves** are disk checkpoints, about a second on a warm sandbox.
- **Fork World** is a disk branch that shares data with its parent. You experiment in your version while your friends stay in the original, then bring one object back with attribution.
- **Alternatives** each run in their own sandbox fork.
- **Publishing** copies a scrubbed release to its own location. A stranger's remix goes to a new disk.

Some limits had to be designed around. Mounts are last-write-wins, so a database lease with fencing tokens enforces one writer. A reused sandbox caches directory listings, so the cache is invalidated before reading a new version.

## Spending caps

Requests pass through per-user and per-world quotas, concurrency limits, and daily spend caps. Anything estimated as expensive, and every alternatives request, is refused with the estimate until you confirm it. Simple edits go to a cheaper, faster model. A full five-prompt session cost about $0.21 of Claude usage.

With no keys at all, the app runs in a labelled local mode: worlds on disk, a scripted planner instead of a model, and `LOCAL` and `FIXTURE AI` badges in the HUD so nothing passes for an AI result. The screenshots above were taken in that mode.

## What hasn't been tested

- Frame rate was only measured with software rendering, never on a real GPU.
- One server process owns a world. Running several has not been tried.
- The OpenAI and Meshy adapters exist but have never run against the real services.

## Stack

- **TypeScript** monorepo with **pnpm**: web client, server, worker, and shared packages for the protocol, simulation, procedural generation, and game rules
- **React**, **Vite**, and **PlayCanvas** for the client, with all music and sound synthesised in the browser through the Web Audio API
- **Node** and **Colyseus** for the authoritative room server, with **Rapier** physics and **PostgreSQL**
- **Claude** for planning, with optional detailed 3D models from Tripo through **Livepeer**
- **Archil** disks, sandboxes, checkpoints, and branches for storage and tool execution
- **Vitest** and multi-browser end-to-end tests, and **Remotion** for the demo video
