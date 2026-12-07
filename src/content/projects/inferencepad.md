---
title: InferencePad
tagline: Running large open-weight LLMs on a CPU-only ThinkPad, measuring where the time goes, and making it faster one change at a time.
status: active
started: 2026-11-20
stack: [llama.cpp, C++, Python, Linux]
repo: https://github.com/sakthidevhq-ship-it/inferencepad
featured: true
---

The goal is DeepSeek V4 Flash on this exact laptop at a usable speed, with no hardware upgrades. Its smallest quantised file is 82.5 GB and the laptop has 13.7 GB of RAM, so most of the model has to live on the SSD and be read as it is needed.

## The machine

| | |
|---|---|
| Laptop | ThinkPad E15 Gen 2, Ubuntu 26.04 |
| CPU | Ryzen 5 4600U, 6 cores / 12 threads, no GPU |
| RAM | 2 × 8 GB DDR4 at 2400 MT/s, 13.7 GB usable |
| SSD | NVMe, about 1.3 GB/s on direct reads when cool |

## Where it stands

Only gpt-oss-20b has been run so far. A 20B model fits in RAM, so the server is held to 4 GB and two cores to make it behave like a model that does not fit. An in-RAM run of the same prompts is the reference for both speed and text.

The main piece of work is an **expert pool**: a patch to llama.cpp that keeps expert weights in its own memory slots, reads them from the model file with direct I/O, and evicts the least recently used. It replaces the Linux page cache for the 87% of the file that is expert weights.

All 10 test prompts, 2 cores / 4 threads, three runs of each during the night of 6–7 December:

| Run | Tokens/sec, in the order run | SSD read per token | Text |
|---|---|---|---|
| In RAM | 7.43, 7.14, 8.01 | 0 MB | reference |
| 4 GB, Linux page cache | 0.79, 0.81, 0.90 | 564 MB | identical |
| 4 GB, expert pool (2,800 MB) | 1.16, 1.32, 1.71 | 495 MB | identical |

Run back to back, the pool is 1.5 to 1.9 times plain Linux with the same output on every prompt.

[A 20B model in 4 GB of RAM](/blog/a-20b-model-in-4gb-of-ram/) goes through the measurements.

## What is not settled

- **How fast the capped runs really are.** The SSD reads at a quarter of its speed when hot, and it is hot for the whole of every capped run.
- **Whether gpt-oss-20b’s expert reuse carries over.** V4 Flash is trained with explicit load balancing, which pushes expert usage toward uniform. The plan is to rent a 128 GB machine for a few hours and measure it.
- **Lossy speedups.** Letting the router prefer experts already in RAM halves the SSD reads, but it changes the output and there is no quality score for it yet.

## Rules for experiments

1. Change one thing, run it, and write down the result and what was learned.
2. A speed number only counts alongside a check of the output against the baseline.
3. The hardware is fixed.
4. Compare speeds only between runs made back to back, and only believe a difference well above 15%.
5. Write each number with how it was got: measured, calculated or scaled.

## Notes from this project

- [A checksum that changed on every run](/notes/checksum-changed-on-every-run/)
- [The logger was slowing down what it measured](/notes/logger-inside-the-measurement/)
- [gpt-oss puts today’s date in every prompt](/notes/date-in-the-chat-template/)
- [llama-server keeps every finished prompt in memory](/notes/llama-server-prompt-cache-under-a-memory-cap/)
- [My SSD reads at a quarter of its speed when hot](/notes/hot-nvme-reads-slower/)
