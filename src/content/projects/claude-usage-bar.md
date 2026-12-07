---
title: Claude Usage Bar
tagline: Claude Code rate limits, running agents and prompt-cache state, in the macOS menu bar.
status: active
started: 2026-09-17
stack: [Swift, AppKit, Core Animation]
repo: https://github.com/sakthi535squad/claude-usage-bar
cover: ../../assets/projects/claude-usage-bar.png
coverAlt: The dropdown, showing 5-hour and 7-day usage bars above a list of Claude Code sessions grouped into Needs you, Working and Kept warm.
featured: true
---

Claude Usage Bar puts the state of every Claude Code session on this Mac into one line of the menu bar:

```
⚑1  5h 13%  7d 79%  ⟳ 2 busy (+3)
```

It is native Swift, a single binary with no dependencies and no Xcode project. Idle CPU is indistinguishable from zero.

## What it shows

- **Rate limits.** The 5-hour and 7-day windows, each turning orange at 70% and red at 90%.
- **Pace forecast.** A line fitted to the last hour of readings says whether the 5-hour window will fill before it resets: `full by 3:40 PM`, or `on pace — ~N% at reset`.
- **Needs you.** Sessions waiting on a permission dialog or a question jump to the top, badge the menu bar with `⚑N`, and send a notification after a minute.
- **Working sessions.** How long each turn has run, context size once it passes 200k, and `⚠ silent` when a busy session has written nothing for 10 minutes. That is usually a hung tool or MCP call.
- **Agent counts.** Top-level sessions and background subagents, as in `2 busy (+3)`.
- **Prompt cache status.** Each idle session shows its last cache hit and the time left before the cache lapses (`97% hit · 42m warm`), or `cache cold`.

## Keep Cache Warm

Pin an idle session and it is pinged shortly before its prompt cache expires, so coming back to it costs cache-read prices and not a full rewrite. One avoided cold turn pays for about 20 pings. Every ping’s tokens and list-price cost are recorded locally.

[Keeping Claude Code’s prompt cache warm](/blog/keeping-the-prompt-cache-warm/) covers how a ping reproduces a session’s cached prefix byte for byte.

## Privacy and cost

- **One network call.** `GET https://api.anthropic.com/api/oauth/usage` every 5 minutes, the same endpoint Claude Code’s `/usage` uses. It is undocumented and may change.
- **The token stays in the Keychain.** It is read fresh on each poll and never stored or sent anywhere else.
- **Everything else is local file reads** of `~/.claude`, and costs nothing against the rate limit.

## Releases

| Date | Release | What landed |
|---|---|---|
| 6 Oct 2026 | v0.4 | Keep Cache Warm: pin an idle session and its prompt cache never lapses. |
| 3 Oct 2026 | v0.3 | Control panel: a *Needs you* queue, the 5-hour pace forecast, and a flag for busy sessions that have gone silent. |
| 24 Sep 2026 | v0.2 | Live agent counts: busy, waiting and idle sessions plus in-flight subagents. |
| 20 Sep 2026 | v0.1 | 5-hour and 7-day utilisation in the menu bar, coloured as they near the limit. |

## Install

It needs macOS 13 or later, the Xcode Command Line Tools, and Claude Code signed in on the same Mac.

```bash
git clone https://github.com/sakthi535squad/claude-usage-bar.git
cd claude-usage-bar
./build.sh            # builds and installs /Applications/ClaudeUsage.app
open -a ClaudeUsage
```
