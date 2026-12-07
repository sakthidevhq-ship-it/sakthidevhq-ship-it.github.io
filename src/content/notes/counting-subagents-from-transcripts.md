---
title: Counting Claude Code subagents that have no process
date: 2026-10-03
tags: [claude-code]
---

Top-level Claude Code sessions are easy to count. Each one registers itself at `~/.claude/sessions/<pid>.json` with a `status` of `busy`, `idle` or `waiting`. The file outlives a crash, so each entry needs confirming with `kill(pid, 0)`.

Subagents run in-process and have no pid. They have to be counted from the parent’s transcript:

- An `Agent` tool_use is pending until it finishes.
- A **foreground** agent finishes when a `tool_result` quotes its id.
- A **background** agent gets that `tool_result` immediately, marked `toolUseResult.isAsync`. Its real finish is the later `<task-notification>` that carries its `<tool-use-id>`.

Transcripts get large, so read them incrementally: each pass reads only the bytes appended since the last one. The first pass over a 40 MB transcript takes about a second. After that it is a few KB a minute.
