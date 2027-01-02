# Enormous Brain Robotics Development Platform

Version 0.1.0-dev | Started 2026-12-09

A portable, hardware-independent platform for expressive artificial creatures. Product repositories remain independent; this directory is a temporary staging location until a dedicated repository can be created.

## Start here
- [ROADMAP.md](ROADMAP.md): milestone gates and dependencies.
- [PROGRESS.md](PROGRESS.md): dated evidence, decisions, blockers and next actions.
- [ARCHITECTURE.md](ARCHITECTURE.md): design rules and reference policy.
- [src/contracts.mjs](src/contracts.mjs): executable v0.1 contracts.
- [examples/robots.json](examples/robots.json): uncalibrated simulation fixtures.
- [examples/motions.json](examples/motions.json): sample body-specific motions.
- [tests/contracts.test.mjs](tests/contracts.test.mjs): regression suite.

Requires Node.js 20+; no dependencies. From this directory run:
```sh
node --test tests/contracts.test.mjs
```

No hardware execution, firmware, simulation physics or website integration is included in this milestone. All example profiles are fictionalized development fixtures, not measured specifications. Never use their limits to drive motors.

## Working agreement
Each milestone must include runnable code, tests, documentation, a dated progress entry, and explicit blockers. Update PROGRESS.md in the same PR as each change. Do not mark a gate complete merely because code exists. Product integration is via versioned contracts and adapters, not cross-repository copy/paste.
