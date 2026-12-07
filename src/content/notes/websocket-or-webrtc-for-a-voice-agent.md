---
title: WebSocket or WebRTC for a browser voice agent
date: 2026-12-04
tags: [webrtc, websockets, voice]
draft: true
---

A browser can send microphone audio to a voice agent over a WebSocket or over WebRTC. One starts faster and the other holds up better during the call.

## Starting the call

Count the round trips before audio can flow.

A WebSocket needs about 3: the TCP handshake, the TLS handshake, and the HTTP upgrade.

WebRTC through a relay needs many more. There is signalling to exchange the offer and answer, an allocation on the TURN server, connectivity checks, and a DTLS handshake before any media. I counted about 13 for one such design.

At a 60 ms round trip that is roughly 0.2 s against 0.8 s. The 0.8 s is a best case. It leaves out cold DNS, the microphone starting, and any retry.

## During the call

A WebSocket carries raw audio over TCP. At 16 kHz, 16-bit mono, that is 256 kbps. When a packet is lost, TCP holds back everything behind it until the retransmission arrives, so the audio stalls.

WebRTC carries Opus over UDP at 24–32 kbps, about a tenth of the bitrate. A lost packet costs a few milliseconds of audio, and the rest keeps moving.

So the weak mobile network is where a WebSocket is at risk, and the start of the call is where WebRTC is.

## Two things that are easy to get wrong

- **8 kHz is the phone network, not the transport.** A WebSocket carries any sample rate you send.
- **The relay does not always get UDP.** Where UDP port 3478 is blocked, TURN falls back to TCP or TLS on 443, and WebRTC loses the advantage it had over a WebSocket.
