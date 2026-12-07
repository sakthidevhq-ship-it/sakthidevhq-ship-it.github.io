---
title: A 20B model in 4 GB of RAM
description: What limits a mixture-of-experts model that does not fit in memory, measured on a CPU-only ThinkPad with gpt-oss-20b held to 4 GB.
date: 2026-12-07
tags: [llm, inference, llama-cpp, performance]
draft: true
---

I want to run DeepSeek V4 Flash on my ThinkPad. The laptop has a Ryzen 5 4600U, 13.7 GB of usable RAM, an NVMe SSD and no GPU. The smallest quantised V4 Flash file is 82.5 GB, so most of the model has to stay on the SSD and be read as each token needs it.

[ThinkPad Inference](/projects/thinkpad-inference/) is where I measure that. The experiments so far use a stand-in that runs in minutes: gpt-oss-20b at Q4_K_M, an 11.6 GB file, with llama.cpp held to 4 GB of RAM and two cores. This post is what those runs have shown since 20 November.

## What one token reads

gpt-oss-20b is a mixture-of-experts model. Each of its 24 layers holds 32 experts, and a router picks 4 of them for every token. Expert weights are 87% of the file.

One generated token reads about 2.3 GB of weights: 1.27 GB of picked experts, plus the attention and output matrices that every token uses.

With the whole model in RAM, 6 threads generate about 11 tokens a second. That is roughly 26 GB/s of weights, close to what dual-channel DDR4 delivers, so more threads barely help:

| Threads | Tokens/sec |
|---|---|
| 2 | 8.5 |
| 4 | 9.3 |
| 6 | 11.2 |

The 26 GB/s is calculated from the speed, not measured.

## Under a 4 GB cap

Run with `--no-repack`, llama.cpp maps the model file and leaves the paging to Linux. Under the cap, the same prompt runs about eight times slower:

| Run | Tokens/sec | SSD read per token | Kernel CPU per token |
|---|---|---|---|
| In RAM | 9.29 | 0 MB | 2 ms |
| 4 GB, Linux page cache | 1.09 | 506 MB | 1,000 ms |
| 4 GB, expert pool | 2.20 | 420 MB | 24 ms |

The text is identical in all three. The router’s picks do not depend on the cap: 67,104 picks compared between a capped run and an in-RAM run, all the same. So a one-minute run in RAM gives the exact list of experts a slow capped run will ask for.

Linux keeps the attention, router and output weights in RAM, about 1 GB, because every token touches them. The experts fight over the rest. That leaves room for 216 experts, and one token needs 96.

## Where the time went

I had assumed a capped run spends its time waiting on the SSD. Measured, the split of thread time was:

- 12–18% on the model’s own maths
- 28% on Linux page handling
- 54% waiting on SSD reads

Linux evicts 4 KB pages, not whole experts. The commonest state for an expert just before use was “partly in RAM”, at 50% of picks. Each of those is a run of page faults.

## The expert pool

The pool is a patch to llama.cpp. It gives expert weights their own memory slots, one per 4.2 MB slice, fills them with direct reads from the model file, and evicts the least recently used. The page cache is left with only the 1 GB of weights that every token needs.

On that prompt, kernel CPU fell from 1,000 ms to 24 ms a token and the speed doubled, with the same output. The pool’s eviction rule is plain least-recently-used, so the gain came from removing the page handling and not from smarter caching.

## What caching cannot do

Expert usage is skewed. In one 699-token response, 66 of the 768 experts were never picked, the most used quarter covered 67% of picks, and 42% of picks repeated the expert the same layer used for the previous token.

I expected that pinning the popular experts in RAM would roughly double the hit rate. Replaying the recorded picks through different cache rules says otherwise:

| Rule, 216 slots | Read from SSD per token |
|---|---|
| Least recently used | 379 MB |
| Pin the most used, ranked with hindsight | 358 MB |
| Recency plus frequency | 310 MB |
| Perfect knowledge of the future | 203 MB |

Pinning is worth 5–10%. Even a cache that knows the future still reads 203 MB a token, because a token needs 96 experts and four tokens in a row touch 215 different ones.

## The arithmetic for the real target

Time per token splits into two terms:

```
T = Tc + (1 - h) × E / R
```

`Tc` is compute time, `E` is expert bytes per token, `R` is SSD read speed, and `h` is the share of expert bytes already in RAM. On the 20B pool run this predicts 0.413 s a token against 0.426 s measured.

For V4 Flash on this laptop, `E` is 1.78 GB and `R` is 1.3 GB/s. With every expert read from the SSD that is 0.59 tokens a second. Two tokens a second would need about 87% of expert bytes already in RAM, while only about 10% of the experts fit.

Replaying the 20B traces with a cache that small gives 17% hits for least-recently-used and 41% with perfect foresight. Caching with unchanged routing cannot get there. What is left either changes the output (routing toward experts already in RAM, using fewer experts per token) or hides the wait by reading while the cores compute.

These V4 Flash figures come from its config and the 20B traces. I have not run the model.

## What repeated and what did not

On the night of 6–7 December I ran 15 suites of the same 10 prompts to find the noise floor.

- **Text repeats exactly.** Every lossless run matched the in-RAM text on all 10 prompts.
- **Speed does not.** The same configuration moved 12% in RAM, 14% on plain Linux and 47% with the pool (1.16, 1.32, then 1.71 tokens a second), always faster later in the night.
- **Back-to-back pairs are the only fair comparison.** On those, the pool was 1.47, 1.63 and 1.90 times plain Linux.
- **The best figure has not come back.** The 2.20 tokens a second in the table above is from 25 November. The same prompt with the pool has run at 1.34 to 1.77 since.
- **Cache-aware routing did not hold up.** Letting the router take a slightly lower-scoring expert that is already in RAM had looked like the big win: 2.16 against 1.31 tokens a second across 10 prompts in an earlier test. Over three repeat runs it gave a different text every time, lost 2 of 30 answers to reasoning loops, and ended about level with the lossless pool.

The SSD sat at 67–68 °C for the whole of every capped run, and it [reads at a quarter of its speed when hot](/notes/hot-nvme-reads-slower/). Cooling the drive may be worth more than the next caching idea.

## Next

- A quality score for changes that alter the output, with the bar decided before the runs.
- Better eviction in the pool, measured at 216 slots and at 77.
- Reading experts while the cores compute.
- A few hours on a rented 128 GB machine to measure V4 Flash’s expert reuse. That model is trained to spread its load across experts, so the reuse I measured on gpt-oss-20b may not carry over. It is the assumption most likely to fail.
