---
title: The logger was slowing down what it measured
date: 2026-11-25
tags: [benchmarking, llama-cpp, linux]
draft: true
---

To see which expert weights were in RAM, I had llama.cpp ask Linux about 72 tensors before every token, with `mincore`. Logging cost between 37 and 184 ms a token, in runs where a token takes about 600 to 750 ms.

It also bent the comparison. The baseline run paid 37 ms a token for logging, and the routing change I was comparing it with paid 184 ms.

The fix was to move the looking outside the thing being measured:

- A separate watcher process, outside the memory cap, sweeps the tensors in a loop and publishes a 768-byte map of what is in RAM. The server reads that map.
- The trace goes through a pipe to a writer that is also outside the cap, so the file writes are not charged to the capped process.

Overhead fell to about 5 ms a token. On the same prompt, the routing change went from 1.74 to 2.51 tokens a second.

The watcher’s view is on average 142 ms old, so it is slightly optimistic about what is in RAM. An exact check is still there behind a flag for the runs that need it.
