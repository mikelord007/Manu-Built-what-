---
title: "Stagehand"
description: "an app for Even Realities G2 glasses that watches your Google Meet or Zoom chat while you teach: when three people say they can't hear you, or keep hitting the same error, one short line appears in your glasses next to the time left, and a tap acknowledges it"
date: "2026-11-29"
category: ai
image: "/images/stagehand.png"
imageAspect: "2 / 1"
detailMedia: "/images/stagehand-detail.png"
detailAspect: "1 / 1"
githubUrl: "https://github.com/mikelord007/stagehand-g2"
---

When you're presenting slides or live-coding in an online workshop, the chat is the one thing you can't watch. Three people type "can't hear you" and you keep talking for four minutes. Stagehand reads the chat for you and puts one short line in your **Even Realities G2** glasses when something needs you: `Audio issue · 3 people`. Tap to acknowledge and keep teaching.

The rest of the time the display shows almost nothing: an hourglass with the minutes left, and the agenda item coming up next.

Built for an Even Realities hackathon, in the **AI Assistants & Work** track. The images above are framebuffer captures from the official Even Hub simulator.

---

## One thing at a time

The G2 display is 576×288, monochrome, and you're looking at a room through it. So the glasses show the fewest words that still say what is happening, hug the top-left and bottom-left corners, and leave the middle of your view empty.

- **Home:** time left, the next agenda item, and nothing else unless there's something to do.
- **Alert:** what the chat says and how many people said it, with Acknowledge, Save question, or Dismiss.
- **Questions:** one saved question at a time, to mark answered or defer.

Scroll moves the selection, tap runs it, double-tap goes back. The detail lives in the companion app on the phone (or the same app in a browser): every quoted message, alert history, saved questions, settings.

Stale states are shown rather than hidden: `Offline 0:42`, `Chat: stale`, `Chat: open the chat panel`.

## Deciding what's worth interrupting you

A browser extension captures the meeting chat from the Google Meet or Zoom Web App tab and sends it to the Stagehand server, which sorts it in two tiers:

1. **Rules, instantly.** Audio, video, screen-share, and "can't read the screen" complaints are matched by deterministic rules in under a second, along with recoveries ("I can hear now") and agreements ("same", "+1").
2. **Claude, for the ambiguous rest.** Possible blockers and questions are batched and grouped by meaning, so three differently worded versions of the same deploy error become one `Shared blocker · 3 people`.

Counting is done in code, never by the model. An alert fires when enough *distinct people* say the same thing inside a rolling window, so one person repeating themselves is still one person. And Stagehand reports what the chat says ("3 participants report no sound"), never a diagnosis ("your mic is muted").

Only one alert is on the glasses at a time, the most severe first. Acknowledging it puts that topic into cooldown, and only fresh evidence from enough people brings it back.

If there's no API key, or the model times out, refuses, or runs over its token budget, grouping falls back to a token-overlap rule and every surface says so, including a footer on the glasses.

## Answers from your own materials

Connect Google Calendar and Stagehand finds the workshops you teach, then reads what's attached to each one: the event description, linked Slides, Docs, Sheets, and PDFs, and public web pages. From those, Claude writes a short technical brief and a draft agenda.

During the workshop, when several people hit the same blocker or ask the same thing, Claude drafts a reply grounded only in those materials. A draft that cites a link not in the materials is thrown away. The glasses show the answer with **Post answer to chat**; nothing is posted until you approve it, and then the extension types it into the meeting chat for you.

You can also set private reminders that appear on the glasses at a set time into the session.

## Chat is untrusted

Student messages are treated as data everywhere. The model has no tools: it can only label the messages it was handed, and its output is re-validated before anything is counted. It can't change the timer, post to chat, or mark a question answered, so a prompt injection in the chat is just another message to classify.

Private and direct messages are never forwarded, and neither are the teacher's own.

## Surviving a sleeping phone

The glasses are driven by a web view inside the Even app on the phone, which Android will happily suspend. So nothing that matters lives there. All state is on the server in SQLite, the timer is a pure function of stored timestamps, and every change pushes a small full snapshot over a WebSocket. A phone that slept, a dropped connection, or a server restart all recover the same way: reconnect and take the latest snapshot.

## Stack

- **TypeScript** monorepo: server, app, extension, and a shared package of **zod** schemas and the glasses view-model
- **Fastify** and Node's built-in **SQLite** for the server, with WebSockets for live state
- **React** and **Vite** for the app, rendering to the glasses through the **Even Hub SDK**
- **Chromium MV3 extension** with separate Google Meet and Zoom Web App adapters
- **Claude** with structured output for grouping, briefs, agendas, and answer drafts
- **Vitest** for tests, plus a scripted end-to-end run on the official Even Hub simulator
