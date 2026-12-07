---
title: Animating a menu bar title costs 13 ms a frame
date: 2026-09-24
tags: [macos, swift, performance]
---

Setting the title of an `NSStatusItem` again forces the entire menu bar to re-measure. I measured it at about **13 ms a frame**.

That makes a text spinner expensive even when it barely moves:

| Spinner | Frame rate | CPU |
|---|---|---|
| Animated title | 2 fps | 2.93% |
| Animated title | 8 fps | 6.62% |
| `CAShapeLayer` with a rotation | 60 fps | 0.37% |

The fix was to stop touching the title. The spinner in [Claude Usage Bar](/projects/claude-usage-bar/) is a layer-backed `CAShapeLayer` with a Core Animation rotation. The compositor does the work, and the cost is indistinguishable from idle.
