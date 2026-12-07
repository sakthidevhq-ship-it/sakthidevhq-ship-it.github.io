---
title: gpt-oss puts today’s date in every prompt
date: 2026-12-06
tags: [llama-cpp, benchmarking]
draft: true
---

The chat template inside the gpt-oss-20b model file writes the current date into every prompt. With temperature 0 and a fixed seed, the same question still gave different text on different days.

That broke my check for lossless changes, which is “the output is identical to the baseline”. A run could never match a baseline made on an earlier day.

The fix is a copy of the template with the date fixed, passed to llama-server with `--chat-template-file`. With the date pinned to 26 November, all 9 unchanged prompts matched the 26 November run word for word.

Runs made before I pinned it can only be compared with other runs from the same day.
