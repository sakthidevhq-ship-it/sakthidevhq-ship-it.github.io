---
title: Keeping Claude Code’s prompt cache warm
description: An idle Claude Code session loses its prompt cache within the hour, and the next turn pays to write all of it again. Here is how Claude Usage Bar pings a session so that never happens, and what each ping costs.
date: 2026-10-06
tags: [claude-code, prompt-caching, macos]
---

A Claude Code session that sits idle loses its prompt cache. The cache lasts an hour at most, and five minutes on the shorter setting. When you come back, the next turn writes the whole context to the cache again.

On a 1-hour cache, writing costs 2× the input price. Reading costs 0.1×. A long session that has gone cold pays the write price on its whole context.

[Claude Usage Bar](/projects/claude-usage-bar/) has a feature for this, called Keep Cache Warm. You pin an idle session, and the app pings it shortly before the cache would lapse. This post covers how the ping works and when it is worth paying for.

## What a ping is

A pinned session gets a ping when 10 minutes are left on a 1-hour cache, or 2 minutes on a 5-minute one. The ping replays the session’s cached prefix. That resets the cache’s lifetime, so the next real turn reads its context at cache-read prices.

The arithmetic favours pinging. One avoided cold turn pays for about 20 pings, which is roughly 17 hours of keeping a session pinned.

## Reproducing the prefix byte for byte

A cache read only happens when the request’s prefix matches what was cached exactly. A ping that sends a slightly different system prompt or tool list reads nothing, and writes a second cache at full price.

The ping is this command:

```bash
claude -p --resume <id> --fork-session --no-session-persistence
```

It is launched with the live process’s own executable, arguments and environment, which the app reads with `KERN_PROCARGS2`. Claude Code records the system prompt on a session’s first request, and a resume sends that record again. So with the same model, thinking, effort, tools and setting sources, the prefix comes out byte-identical.

Only the flags for I/O, identity and permissions are dropped. The ping runs with default permissions, which deny any tool call. Hooks are off, and `--max-turns 1` caps it at a single turn. Nothing is written to the session’s transcript.

Measured on two sessions, 63.7k of a 64k context was read back from cache, and 173k of 170k. A real turn sent after the pings read 99% of its context from cache.

You can see exactly what a ping would run without sending it:

```bash
ClaudeUsage --ping <pid> --dry-run   # the exact command a ping would run
ClaudeUsage --ping <pid>             # one real ping; exit 2 if it missed the cache
```

## When not to ping

A ping that goes wrong costs more than no ping, so the feature has several guards.

- **Cold sessions are left alone.** Warming one up costs the full rewrite that the next real turn would pay anyway.
- **A ping that misses gets unpinned.** If it reads less than 90% of the session’s last context from cache, it warmed a different prefix. Repeating it would pay write prices every time.
- **Pins expire** after 24 hours without a real turn in the session, or when the session ends. Pings do not count as turns.
- **Pings pause** while the 5-hour rate-limit window is at 90% or more.

## Counting what it costs

Every ping is logged to `~/.config/claude-usage-bar/keepwarm.log` with its token counts and list-price cost. Each successful ping also adds to a per-day total, kept for 30 days. The menu shows today’s cost next to the pinned sessions, and totals for today, 7 days and 30 days.

The cost is computed from the ping’s own token counts at the session model’s list price: cache reads at the read price, cache writes at 1.25× input for a 5-minute cache or 2× for a 1-hour one, plus input and output.

The `total_cost_usd` figure that `claude -p` reports is not used. On a resumed session it includes everything the session had already spent, which would make every ping look as expensive as the whole conversation.

## Keeping every session warm

Pinning by hand works for one or two sessions. For the rest there is Keep All Sessions Warm, set to off, 8, 24 or 48 hours. Every live session whose last real turn falls inside that window is pinned, and new sessions start pinned. Each one is dropped once it has been idle that long.

A session you unpin by hand, or one whose ping missed, is not pinned again. Turning the setting off drops the automatic pins and keeps the manual ones.

The source is on [GitHub](https://github.com/sakthi535squad/claude-usage-bar), and the logic described here is in `Sources/KeepWarm.swift`.
