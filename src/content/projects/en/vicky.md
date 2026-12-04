---
title: VICKY
summary: An edge-cloud navigation assistant for visually impaired users, with three compute architectures benchmarked under packet loss and latency.
tier: flagship
order: 3
team: Team of 4
role: Lead
start: 2026-03
end: 2026-06
stack: [YOLOv8, ZED SLAM, Whisper, Ollama Phi-3, sentence-transformers, FastAPI, WebSockets]
categories: [ai, backend]
outcome: { value: "3", label: "compute architectures benchmarked: local, cloud and edge-cloud hybrid" }
links: { repo: "https://github.com/rjsreino/capstone-ai-smart-robot" }
caseStudy: true
diagram: vicky
gallery:
  - { alt: "VICKY supervisor HUD", caption: "Browser HUD: live video, bird's-eye obstacle view and latency charts" }
  - { alt: "VICKY smartphone app", caption: "Smartphone app: voice commands, spoken guidance and the live map" }
---

## Problem

Indoor spaces are hard to move through without sight. GPS does not work inside, and a cane only finds what it touches. Our capstone set out to build an assistant that warns about obstacles, recognizes doors and exit signs, and answers spoken questions, fast enough to be safe.

The project began as a robot rover inherited from a previous team. When that hardware turned out to be unusable, we rebuilt it as a wearable system: a ZED stereo camera, a GPU laptop carried in a backpack, and the user's smartphone for voice.

That left one hard question: where should the AI run? On the laptop, on a server, or split between them?

## My contribution

As team lead, I:

- Deployed and compared three compute architectures on the same hardware: fully local, pure cloud, and an edge-cloud hybrid.
- Built the FastAPI REST and WebSocket endpoints and the browser supervisor HUD (live video, a bird's-eye obstacle view, latency charts).
- Trained custom YOLOv8 detectors for exit signs (two versions) and doors, running alongside a standard COCO model.
- Built a simulation harness that measures safety reaction time under packet loss, round-trip latency and bandwidth limits.
- Added semantic target matching with sentence-transformers, so "somewhere to sit" finds a chair or a bench.

## Technical decisions

### Safety runs locally; reasoning can go remote

Running everything on the laptop is fast, but heavy models compete for one GPU. Running everything on a server gives more compute, but every obstacle warning then crosses the network. In the hybrid mode, depth-based obstacle avoidance runs on the laptop at 15 FPS and never waits for the network, while slower VLM and LLM queries go to the server asynchronously. A dropped packet can delay an answer, but not a stop warning.

### A rule-based fallback for the language model

Phi-3 (through Ollama) writes the spoken answers. If it is unavailable or errors, deterministic rules answer instead, using the detected objects, their depth and the left, center and right clearance. Basic spatial answers never depend on a generative model.

### Saved maps keep only static objects

Doors, exit signs and furniture go into the saved room map. People, bags and other movable objects are only overlaid live. A person can block a route right now without being stored as a wall forever.

## Troubleshooting: a camera that would not run in HD

**The problem.** The ZED camera's diagnostic failed every HD mode (2K, 1080p, 720p) as "not recognized" and asked for a USB 3.0 port. Only the VGA modes started, so the laptop's connection was limited to USB 2.0 bandwidth.

**The fix.** We built the pipeline around VGA (672 × 376) at a steady 15 FPS and made the low-resolution depth usable: filtering invalid values (NaN, infinity, zero), clipping depth to a working range, and median-downsampling it into left, center and right clearance zones and a 100 × 100 occupancy grid.

## Results

- **3** working deployment modes on the same hardware, with a harness to compare them under network faults
- A **15 FPS** local safety loop that keeps working when the network does not
- A **100 × 100** occupancy grid with saved room maps and A* routes to doors and exits

What I learned: check inherited hardware and dependencies on day one, and never let one person be the only owner of a critical part. Both lessons came from the rover we could not use.
