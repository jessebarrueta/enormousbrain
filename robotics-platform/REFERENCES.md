# External reference library

Reviewed 2026-12-09. References are research candidates, not approved dependencies. Before importing any artifact, pin its upstream revision, inspect its license and asset/dependency provenance, and test the intended integration. No third-party code or assets imported.

## MOZI — advanced articulated control
- https://zhibanpanda.com/mozi
- https://github.com/ZhibanpandaRobot/mozi_rl — stages 03, 04, 05, 07: actuator models, motion retargeting, training and policy export.
- https://github.com/ZhibanpandaRobot/mozi_hardware — stages 02, 03: printed components and calibration.
- https://github.com/ZhibanpandaRobot/mozi_runtime — stage 06: monitor availability.
- Licensing: previously identified GPLv3 software and noncommercial model terms; recheck each artifact before use.

## Dorian Todd / Sesame — priority reference for accessible robots
- https://www.doriantodd.com/sesame/ and https://github.com/dorianborian/sesame-robot/ — stages 02, 03, 06, 09. ESP32, eight servos, OLED expressions, print/wiring/BOM guides, local Wi-Fi and REST API, serial debugging, calibration, power-distribution board, motor-testing directory. Upstream advertises Apache-2.0 and $50–60 parts cost; individual artifact provenance still requires review.
- https://github.com/dorianborian/sesame-studio — stage 05. Visual posing using actual STL geometry, keyframe sequences, bitmap face editing, firmware code export. Evaluate synchronized motion and face tracks with a portable clip format rather than requiring firmware recompilation.
- https://one-for-all.github.io/sesame-robot-sim/ — stage 04. Community Rust browser simulation using URDF, per upstream README. Live simulator could not be accessed in this review; validate separately.
- https://github.com/lukehollis/sesame-ml — stages 04, 07. Community robot descriptions (URDF/MJCF), planning, RL, multi-seed evaluations. Evaluate reproducible benchmarks and a third-party embodiment adapter.
- https://github.com/dorianborian/sesame-companion-app — stages 06, 08. Local-network integration of voice, motion and expression. Inspect API compatibility, authorization and stop behavior before connecting any hardware.

## Related Dorian projects
- https://www.doriantodd.com/projects/fridge-tank/ — stages 06, 08. Independent microcontroller watchdog, command mux, ROS2 navigation, telemetry and assisted teleoperation. Adopt independent safety boundaries, command freshness, fail-neutral behavior and fault injection; never heartbeat stale autonomous commands indefinitely. Timeout values must be determined for our hardware, not copied.
- https://www.doriantodd.com/projects/auto-producer/ and https://github.com/dorianborian/auto-producer — stages 04, 08: overhead marker tracking, shared world-state snapshots and multi-camera automation. Potential physical game arena and Animation Studio integration.
- https://www.doriantodd.com/projects/fly-brain-bridge/ — stages 07, 08: alternative cognition-to-body adapter, learned oscillator and sensory feedback experiments. Upstream explicitly notes that joint streaming/gait has not yet been validated on physical hardware. Treat as experimental research.
- https://www.doriantodd.com/projects/penbot-mini/ — stage 03: mechanical tolerances and calibrated linkage solvers.

## Integration decisions and proposed milestone work
- Stage 02: define component/BOM metadata, print orientation, assembly/wiring artifacts, and a Sesame-compatible import feasibility test. Keep first-party Lil-Bot the main deliverable.
- Stage 03: capture power rail voltage, current transients, servo response, brownouts, trim and direction; document power budgeting and bench safety. Staggering activation is a mitigation, not a substitute for adequately sized power circuitry.
- Stage 04: evaluate a Sesame simulation reference model as an independent interoperability fixture after provenance review.
- Stage 05: synchronized joint, face and later audio tracks; local playback; export/import mapping. Do not alter v0.1 contract without migration and tests.
- Stage 06: local setup, discovery, status and commands; explicit arming, authentication, expiry, independent watchdog, manual stop, recovery and fault tests.
- Stage 07: compare scripted gaits and learned policies on held-out seeds; record falls, tracking, energy, latency and domain variation.
- Stage 08: semantic skill interface independent of intelligence provider; sandbox alternative brains and arena-based games.
- Stage 09: publish printable and kit build paths with BOM, known-good revisions, wiring and assembly guides, diagnostics, extension documentation and contributor examples.

## Verification status
Product documentation and public repository README pages reviewed; not a source-level security audit, license clearance, firmware test or simulation run. Stage 01 acceptance is unchanged.
