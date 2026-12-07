---
title: screencapture can’t see menu bar status items
date: 2026-09-20
tags: [macos, testing]
---

macOS status items and their menus do not appear in `screencapture` output. A menu bar app cannot be checked by taking a screenshot of it.

What worked was giving the binary a headless mode that prints exactly what the menu would show:

```bash
ClaudeUsage --dump                 # what the menu bar shows
ClaudeUsage --dump --cache-only    # exercise the offline fallback path
ClaudeUsage --agents               # session rows as the dropdown shows them
```
