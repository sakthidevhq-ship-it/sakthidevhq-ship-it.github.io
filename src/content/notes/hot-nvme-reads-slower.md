---
title: My SSD reads at a quarter of its speed when hot
date: 2026-12-07
tags: [hardware, benchmarking]
tweet: https://x.com/greanPeas2020/status/2129845692470608358
draft: true
---

A benchmark that did the same work as it had eleven days earlier ran at 1.60 tokens a second where it had run at 2.20. It read the same 420 MB from the SSD per token. The drive was just delivering it more slowly: 848 MB/s against 1,293 MB/s.

Direct sequential reads on the idle machine straight after the run, in the order taken as the drive cooled:

| SSD temperature | Read speed |
|---|---|
| 66 °C | 284 MB/s |
| 57 °C | 163 MB/s |
| 57 °C | 226 MB/s |
| 53 °C | 175 MB/s |
| 55 °C | 424 MB/s |
| 51 °C | 1,100 MB/s |
| 49 °C | 757 MB/s |

It is not a clean curve. At 53 °C and above the drive never read faster than 424 MB/s, and at 51 °C it read 1,100.

The drive idles near 52 °C. Loading the 11.6 GB model alone takes it to 67 °C, and it stays there for the whole of a run. Waiting for it to cool before each run only helps for the first few seconds.

Over one night of repeat runs it read 67–68 °C during every capped run, while its throughput rose from 574 to 846 MB/s as the night went on. My reading is that the drive slows itself to hold that temperature, so its speed is set by how fast heat leaves it, and a cooler room lets it go faster. I have not tested that, and I did not log the room temperature.

What I changed: every run now logs the SSD temperature beside its speed, and I only compare runs made back to back.
