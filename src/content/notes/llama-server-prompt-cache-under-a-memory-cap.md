---
title: llama-server keeps every finished prompt in memory
date: 2026-12-06
tags: [llama-cpp, memory]
draft: true
---

`llama-server` keeps a copy of each finished prompt in its own memory, up to `--cache-ram`, which defaults to 8192 MiB. It does this even when the request sets `cache_prompt: false`.

In RAM that is harmless. Over 10 prompts the server grew from 225 MB to 381 MB.

Under a 4 GB cap it was not. I had sized an expert pool at 2,800 MB, which left just enough page cache for the 1 GB of weights that every token needs. As the prompt copies grew, they pushed those weights out, and every token then read them from the SSD again.

Speed per prompt, in the order run:

```
1.59  1.43  0.90  0.74  0.60  0.53  0.62  0.56  0.55  0.53  tokens/sec
```

The text stayed identical throughout, so nothing looked broken.

With `--cache-ram 0` the server’s memory stays flat. Four of the prompts, run again, came in at 1.56 to 1.63 tokens a second.

The wider point is that a pool sized right up to the cap leaves no room for anything that grows. A longer context would probably do the same.
