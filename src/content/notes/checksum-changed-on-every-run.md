---
title: A checksum that changed on every run
date: 2026-11-22
tags: [linux, hardware, debugging]
draft: true
---

`sha256sum` of an unchanged 11.6 GB model file gave a different answer each time I ran it on my ThinkPad. None of the answers matched the published checksum.

What narrowed it down:

- Reading the file straight from the SSD with `O_DIRECT` was stable. Reading it through the page cache was not.
- About 19 of 2.8 million 4 KB pages came back wrong, the same pages on every pass.
- Every error was the same single bit: bit 6 of the byte at offset `0x28` in a 64-byte line.
- All the bad pages sat between 15.42 and 15.75 GiB of physical memory.

The first download was wrong on disk as well, because it had passed through the page cache on its way to the SSD. It had 54 flipped bits, all in the expert weights of the model’s last layer.

The workaround is to keep Linux out of that range, with this on the kernel command line:

```
memmap=640M$0x3d0000000
```

After that, a scan of 11.82 GiB of physical RAM found no bad pages and the checksum came out right three times out of three. My first attempt excluded only 128 MB, and a rescan found more bad clusters just below it.

It looks like faulty RAM, but I have not been able to prove that. memtest86+ passed over all 15.2 GB. Writing the same bytes into the known bad pages from the CPU, through `/dev/mem`, read back correctly every time. The corruption only ever showed up in pages that the SSD had filled, so the transfer from SSD to RAM is as much a suspect as the memory.

Two habits I kept: download large files with direct writes, and check the model’s checksum at the start of every session.
