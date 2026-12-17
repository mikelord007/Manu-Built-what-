---
title: "Thinking Glasses"
description: "a Lens for Snap SPECS glasses that shows your Claude Code or Codex session as a small city on your desk: folders are districts, files are buildings, subagents are workers who walk to the file they're editing, and when one needs a decision you pinch its question mark and answer"
date: "2026-12-08"
category: ai
image: "/images/thinking-glasses.jpg"
detailMedia: "/images/thinking-glasses-detail.jpg"
detailAspect: "1100 / 931"
liveUrl: "https://thinking-glasses.vercel.app"
githubUrl: "https://github.com/mikelord007/Thinking_Glasses_SPECS"
---

When a coding agent and its subagents are working on your repo, the only way to know what they're doing is to read terminal history. Thinking Glasses puts the session on your desk instead, as a miniature city beside your laptop. Each worker stands at the file it's editing. When one needs a decision from you, a "?" rises over the skyline: pinch it, read the real question from the session, pinch an answer, and it gets back to work.

It's a Lens for **Snap SPECS** plus a small Node bridge on your computer that connects the agent to the glasses. Built for a hackathon in two days.

Everything here has run in Lens Studio's Preview with real Claude Code and Codex sessions, on a virtual desk. Nothing has been tried on physical glasses yet. The live site is a scripted web simulation of the Lens that you can drag around.

---

## Your repo as streets

The bridge reads the repository and lays it out as a city: folders become districts (at most ten), files become buildings, and taller means more lines. Every plot is cached, so the city looks the same after a restart and you learn where things are.

- **Workers** are the agent's subagents. They walk to the file they're on, with a label saying what they're doing. Pinch one for its task and progress, or to send it a message.
- **The parent agent** stands in the town square.
- **Git railway:** one station per commit.
- **Architecture:** a labelled blueprint of the project's parts. Pinch a connection to see the line of code behind it.
- **Effects** you catch from the corner of your eye: a push sends a bolt, a pull brings rain, a finished worker leaves through a portal.

The city can also be enlarged to stand on the floor beyond the desk, and it comes in Classic, Christmas, and Halloween themes.

## Answering with two pinches

The only thing allowed to interrupt you is a request for input. It plays one soft chime from the city's direction, and if the city is out of view, a small arrow points toward it and fades after a few seconds.

Pinch the "?" bubble and a card opens in front of you with the actual question and its answers. Pinch one, or answer in your own words. The answer reaches the session once. If it can't be delivered, the card shows the exact words to type in the terminal, and the worker's hand stays up until the session really resumes.

## Showing the agent the real world

**Show agent** freezes what you're looking at, lets you add a few words, and sends the picture to the session. With Codex it arrives at once as a new turn with an image input. With Claude Code it arrives when the current turn ends.

## The agent can drive the glasses too

The bridge is also an MCP server, so the agent gets tools for the glasses:

- `show_web` screenshots a local page and puts it on a board by the laptop, so you see the page you're building after each edit.
- `show_model` puts a `.glb` your project exports on a pedestal beside the city.
- `get_room_context` reads the picture, words, and measurements you sent from the glasses.
- `describe_architecture` names the project's parts and links, each backed by a cited line of code.

## The bridge

One Node process on one port, with no API keys. Claude Code reports to it through hooks, which a setup script writes into your project's `.claude/settings.json` and nowhere else. Codex runs as an app server that the bridge starts and connects to. The bridge turns both into the same city events and sends them to the Lens over a WebSocket.

The Lens's built-in Demo mode plays a scripted session using those same event shapes, so the city can't tell a replay from a live session.

## Stack

- **Lens Studio 5.25** and **TypeScript** for the Lens, with SPECS **InteractionKit** and **UIKit** for hands and cards
- **Node.js** bridge: WebSocket feed to the Lens, an HTTP hook endpoint for **Claude Code**, and the **Codex** app server
- **MCP** server over Streamable HTTP in the same process, with **Playwright** for page screenshots
- **three.js** for the web simulation, plain HTML and CSS with no build step, on **Vercel**
- **LEAF** scenarios to test the Lens in the Preview
